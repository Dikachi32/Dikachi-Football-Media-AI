import {
  Injectable,
  Logger,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { Subscription, SubscriptionStatus } from './entities/subscription.entity';
import { Invoice, InvoiceStatus } from './entities/invoice.entity';
import { UsersService } from '../users/users.service';
import { CreditsService } from '../credits/credits.service';
import { CreditTransactionType } from '../credits/entities/credit-transaction.entity';
import { PlanType } from '../users/entities/user.entity';

// Credits granted on each plan renewal
const PLAN_CREDITS: Record<PlanType, number> = {
  [PlanType.FREE]:    50,
  [PlanType.CREATOR]: 500,
  [PlanType.PRO]:     2000,
  [PlanType.AGENCY]:  10000,
};

@Injectable()
export class BillingService {
  private readonly stripe: Stripe;
  private readonly logger = new Logger(BillingService.name);

  constructor(
    @InjectRepository(Subscription)
    private readonly subRepo: Repository<Subscription>,
    @InjectRepository(Invoice)
    private readonly invoiceRepo: Repository<Invoice>,
    private readonly usersService: UsersService,
    private readonly creditsService: CreditsService,
    private readonly configService: ConfigService,
  ) {
    this.stripe = new Stripe(
      this.configService.get<string>('STRIPE_SECRET_KEY', ''),
      { apiVersion: '2024-06-20' },
    );
  }

  private getPriceId(plan: 'creator' | 'pro' | 'agency'): string {
    const map: Record<string, string> = {
      creator: this.configService.get<string>('STRIPE_PRICE_CREATOR', ''),
      pro:     this.configService.get<string>('STRIPE_PRICE_PRO', ''),
      agency:  this.configService.get<string>('STRIPE_PRICE_AGENCY', ''),
    };
    const priceId = map[plan];
    if (!priceId) {
      throw new BadRequestException(`Stripe price not configured for plan: ${plan}`);
    }
    return priceId;
  }

  async createCheckoutSession(
    userId: string,
    plan: 'creator' | 'pro' | 'agency',
  ): Promise<{ url: string }> {
    const user = await this.usersService.findById(userId);
    const priceId = this.getPriceId(plan);
    const frontendUrl = this.configService.get<string>('FRONTEND_URL', 'http://localhost:3000');

    let subscription = await this.subRepo.findOne({ where: { userId } });
    let stripeCustomerId = subscription?.stripeCustomerId;

    if (!stripeCustomerId) {
      const customer = await this.stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: { userId },
      });
      stripeCustomerId = customer.id;
    }

    const session = await this.stripe.checkout.sessions.create({
      customer: stripeCustomerId,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${frontendUrl}/billing?success=true`,
      cancel_url: `${frontendUrl}/billing?canceled=true`,
      metadata: { userId, plan },
    });

    if (!subscription) {
      subscription = this.subRepo.create({
        userId,
        plan: PlanType.FREE,
        status: SubscriptionStatus.INCOMPLETE,
        stripeCustomerId,
      });
    } else {
      subscription.stripeCustomerId = stripeCustomerId;
    }
    await this.subRepo.save(subscription);

    if (!session.url) {
      throw new InternalServerErrorException('Failed to create checkout session');
    }

    return { url: session.url };
  }

  async createPortalSession(userId: string): Promise<{ url: string }> {
    const subscription = await this.subRepo.findOne({ where: { userId } });
    const frontendUrl = this.configService.get<string>('FRONTEND_URL', 'http://localhost:3000');

    if (!subscription?.stripeCustomerId) {
      throw new BadRequestException('No billing account found. Subscribe to a plan first.');
    }

    const session = await this.stripe.billingPortal.sessions.create({
      customer: subscription.stripeCustomerId,
      return_url: `${frontendUrl}/billing`,
    });

    return { url: session.url };
  }

  async getSubscription(userId: string): Promise<Subscription | null> {
    return this.subRepo.findOne({ where: { userId } });
  }

  async getInvoices(userId: string): Promise<Invoice[]> {
    return this.invoiceRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: 24,
    });
  }

  // ── Stripe Webhook Handler ────────────────────────────────────────────────

  async handleWebhook(rawBody: Buffer, signature: string): Promise<void> {
    const webhookSecret = this.configService.get<string>('STRIPE_WEBHOOK_SECRET', '');

    let event: Stripe.Event;
    try {
      event = this.stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
    } catch (err) {
      this.logger.error('Webhook signature verification failed', err);
      throw new BadRequestException('Invalid webhook signature');
    }

    this.logger.log(`Processing Stripe webhook: ${event.type}`);

    switch (event.type) {
      case 'checkout.session.completed':
        await this.handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
        break;

      case 'customer.subscription.updated':
        await this.handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
        break;

      case 'customer.subscription.deleted':
        await this.handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;

      case 'invoice.paid':
        await this.handleInvoicePaid(event.data.object as Stripe.Invoice);
        break;

      case 'invoice.payment_failed':
        await this.handleInvoiceFailed(event.data.object as Stripe.Invoice);
        break;

      default:
        this.logger.log(`Unhandled webhook event: ${event.type}`);
    }
  }

  private async handleCheckoutCompleted(session: Stripe.Checkout.Session): Promise<void> {
    const userId = session.metadata?.userId;
    const plan = session.metadata?.plan as PlanType | undefined;
    if (!userId || !plan) return;

    let subscription = await this.subRepo.findOne({ where: { userId } });
    if (!subscription) {
      subscription = this.subRepo.create({ userId });
    }

    subscription.plan = plan;
    subscription.status = SubscriptionStatus.ACTIVE;
    subscription.stripeCustomerId = String(session.customer);
    subscription.stripeSubscriptionId = String(session.subscription);

    const periodEnd = new Date();
    periodEnd.setMonth(periodEnd.getMonth() + 1);
    subscription.renewalDate = periodEnd;
    subscription.currentPeriodStart = new Date();

    await this.subRepo.save(subscription);

    // Update user plan + grant credits
    await this.usersService.updateProfile(userId, {});
    await this.upgradeUserPlan(userId, plan);
  }

  private async handleSubscriptionUpdated(stripeSub: Stripe.Subscription): Promise<void> {
    const subscription = await this.subRepo.findOne({
      where: { stripeSubscriptionId: stripeSub.id },
    });
    if (!subscription) return;

    subscription.status = this.mapStripeStatus(stripeSub.status);
    subscription.cancelAtPeriodEnd = stripeSub.cancel_at_period_end;
    subscription.renewalDate = new Date(stripeSub.current_period_end * 1000);
    subscription.currentPeriodStart = new Date(stripeSub.current_period_start * 1000);

    await this.subRepo.save(subscription);
  }

  private async handleSubscriptionDeleted(stripeSub: Stripe.Subscription): Promise<void> {
    const subscription = await this.subRepo.findOne({
      where: { stripeSubscriptionId: stripeSub.id },
    });
    if (!subscription) return;

    subscription.status = SubscriptionStatus.CANCELLED;
    subscription.plan = PlanType.FREE;
    await this.subRepo.save(subscription);

    await this.upgradeUserPlan(subscription.userId, PlanType.FREE);
  }

  private async handleInvoicePaid(stripeInvoice: Stripe.Invoice): Promise<void> {
    const subscription = await this.subRepo.findOne({
      where: { stripeCustomerId: String(stripeInvoice.customer) },
    });
    if (!subscription) return;

    await this.invoiceRepo.save(
      this.invoiceRepo.create({
        userId: subscription.userId,
        stripeInvoiceId: stripeInvoice.id,
        amount: stripeInvoice.amount_paid,
        currency: stripeInvoice.currency,
        status: InvoiceStatus.PAID,
        description: stripeInvoice.lines?.data?.[0]?.description ?? `${subscription.plan} plan renewal`,
        invoicePdfUrl: stripeInvoice.invoice_pdf ?? undefined,
      }),
    );

    // Grant monthly credits on renewal
    const creditsToGrant = PLAN_CREDITS[subscription.plan] ?? 0;
    if (creditsToGrant > 0) {
      await this.creditsService.addCredits(
        subscription.userId,
        creditsToGrant,
        CreditTransactionType.BONUS,
        `Monthly credits — ${subscription.plan} plan renewal`,
      );
    }
  }

  private async handleInvoiceFailed(stripeInvoice: Stripe.Invoice): Promise<void> {
    const subscription = await this.subRepo.findOne({
      where: { stripeCustomerId: String(stripeInvoice.customer) },
    });
    if (!subscription) return;

    await this.invoiceRepo.save(
      this.invoiceRepo.create({
        userId: subscription.userId,
        stripeInvoiceId: stripeInvoice.id,
        amount: stripeInvoice.amount_due,
        currency: stripeInvoice.currency,
        status: InvoiceStatus.FAILED,
        description: 'Payment failed',
      }),
    );

    subscription.status = SubscriptionStatus.PAST_DUE;
    await this.subRepo.save(subscription);
  }

  private async upgradeUserPlan(userId: string, plan: PlanType): Promise<void> {
    const user = await this.usersService.findById(userId);
    const creditsToGrant = PLAN_CREDITS[plan] ?? 50;

    // Set plan on user record directly via repository update through usersService
    await this.usersService.updateProfile(userId, {});
    // Direct DB update for plan (no dedicated method — extend via raw query)
    await this.subRepo.manager.query(
      `UPDATE users SET plan = $1, credits = $2 WHERE id = $3`,
      [plan, creditsToGrant, userId],
    );

    await this.creditsService.addCredits(
      userId,
      0, // already set directly above — log only
      CreditTransactionType.BONUS,
      `Plan upgraded to ${plan} — ${creditsToGrant} credits granted`,
    );
  }

  private mapStripeStatus(status: Stripe.Subscription.Status): SubscriptionStatus {
    const map: Record<string, SubscriptionStatus> = {
      active: SubscriptionStatus.ACTIVE,
      canceled: SubscriptionStatus.CANCELLED,
      past_due: SubscriptionStatus.PAST_DUE,
      trialing: SubscriptionStatus.TRIALING,
      incomplete: SubscriptionStatus.INCOMPLETE,
    };
    return map[status] ?? SubscriptionStatus.ACTIVE;
  }
}