import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  CheckCircle2, Zap, CreditCard, ExternalLink,
  Download, Crown, Sparkles,
} from 'lucide-react';
import { useSubscription, useInvoices, useCreateCheckout, useCreatePortal } from '@hooks/useBilling';
import { useAuthStore } from '@store/auth.store';
import { Card, CardHeader } from '@components/ui/Card';
import { Button } from '@components/ui/Button';
import { Badge } from '@components/ui/Badge';
import { PLAN_CONFIGS } from '@utils/constants';
import { formatDate } from '@utils/format';
import { cn } from '@utils/cn';
import type { PlanType } from '@/types';

export default function BillingPage() {
  const [searchParams] = useSearchParams();
  const { user } = useAuthStore();
  const { data: subscription } = useSubscription();
  const { data: invoices } = useInvoices();
  const checkout = useCreateCheckout();
  const portal = useCreatePortal();

  useEffect(() => {
    if (searchParams.get('success') === 'true') {
      toast.success('Subscription updated! Your credits have been refreshed.');
    }
    if (searchParams.get('canceled') === 'true') {
      toast('Checkout cancelled', { icon: '↩️' });
    }
  }, [searchParams]);

  const currentPlan = (user?.plan ?? 'free') as PlanType;

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">

      <div>
        <p className="label-mono mb-1">Billing</p>
        <h1 className="font-heading font-bold text-white text-2xl">
          Plans & Subscription
        </h1>
        <p className="text-white/40 text-sm mt-1">
          Manage your subscription, credits and billing history.
        </p>
      </div>

      {/* Current plan summary */}
      <Card>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-brand-accent/15 border border-brand-accent/25 flex items-center justify-center">
              <Crown className="w-5 h-5 text-brand-accent" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <p className="font-heading font-bold text-white text-lg">
                  {PLAN_CONFIGS.find((p) => p.type === currentPlan)?.name ?? 'Free'} Plan
                </p>
                <Badge variant={currentPlan === 'free' ? 'default' : 'active'} dot>
                  {subscription?.status?.toUpperCase() ?? 'ACTIVE'}
                </Badge>
              </div>
              <p className="font-mono text-xs text-white/40 mt-1">
                {subscription?.renewalDate
                  ? `Renews ${formatDate(subscription.renewalDate)}`
                  : 'No active subscription'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="font-heading font-bold text-white text-2xl">{user?.credits ?? 0}</p>
              <p className="font-mono text-xs text-white/40">Credits Available</p>
            </div>
            {currentPlan !== 'free' && (
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<ExternalLink className="w-3.5 h-3.5" />}
                loading={portal.isPending}
                onClick={() => portal.mutate()}
              >
                Manage Billing
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* Plan cards */}
      <div>
        <p className="label-mono mb-4">Choose Your Plan</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {PLAN_CONFIGS.map((plan) => {
            const isCurrent = plan.type === currentPlan;
            const isUpgrade =
              ['free', 'creator', 'pro', 'agency'].indexOf(plan.type) >
              ['free', 'creator', 'pro', 'agency'].indexOf(currentPlan);

            return (
              <motion.div
                key={plan.type}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.15 }}
                className={cn(
                  'relative rounded-card border p-6 flex flex-col',
                  plan.highlighted
                    ? 'border-brand-accent/40 bg-gradient-to-b from-brand-accent/10 to-transparent'
                    : 'border-white/8 bg-surface-raised',
                  isCurrent && 'ring-2 ring-emerald-500/30'
                )}
              >
                {plan.highlighted && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 font-mono text-2xs px-3 py-1 rounded-full bg-brand-accent text-white flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> MOST POPULAR
                  </span>
                )}
                {isCurrent && (
                  <Badge variant="active" className="absolute top-4 right-4">
                    Current
                  </Badge>
                )}

                <p className="font-heading font-bold text-white text-lg mb-1">{plan.name}</p>
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="font-heading font-bold text-white text-3xl">
                    ${plan.price}
                  </span>
                  <span className="font-mono text-xs text-white/40">/month</span>
                </div>
                <p className="font-mono text-xs text-brand-accent mb-4 flex items-center gap-1">
                  <Zap className="w-3 h-3" /> {plan.credits.toLocaleString()} credits/month
                </p>

                <ul className="space-y-2 mb-6 flex-1">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span className="font-body text-xs text-white/60">{feature}</span>
                    </li>
                  ))}
                </ul>

                {plan.type === 'free' ? (
                  <Button variant="secondary" fullWidth disabled={isCurrent}>
                    {isCurrent ? 'Current Plan' : 'Downgrade'}
                  </Button>
                ) : (
                  <Button
                    variant={plan.highlighted ? 'primary' : 'secondary'}
                    fullWidth
                    disabled={isCurrent}
                    loading={checkout.isPending}
                    onClick={() => checkout.mutate(plan.type as 'creator' | 'pro' | 'agency')}
                  >
                    {isCurrent ? 'Current Plan' : isUpgrade ? `Upgrade to ${plan.name}` : `Switch to ${plan.name}`}
                  </Button>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Invoice history */}
      <Card>
        <CardHeader
          title="Billing History"
          description="Your past invoices and payments"
          icon={<CreditCard className="w-4 h-4" />}
        />
        {invoices && invoices.length > 0 ? (
          <div className="divide-y divide-white/5">
            {invoices.map((invoice) => (
              <div key={invoice.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-body text-sm text-white">
                    {invoice.description || 'Subscription payment'}
                  </p>
                  <p className="font-mono text-xs text-white/30 mt-0.5">
                    {formatDate(invoice.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-heading font-semibold text-white text-sm">
                    ${(invoice.amount / 100).toFixed(2)}
                  </span>
                  <Badge
                    variant={
                      invoice.status === 'paid' ? 'active'
                      : invoice.status === 'failed' ? 'error'
                      : 'default'
                    }
                  >
                    {invoice.status.toUpperCase()}
                  </Badge>
                  {invoice.invoicePdfUrl && (
                    <Button
                      variant="ghost"
                      size="xs"
                      leftIcon={<Download className="w-3.5 h-3.5" />}
                      onClick={() => window.open(invoice.invoicePdfUrl, '_blank')}
                    >
                      PDF
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center">
            <CreditCard className="w-8 h-8 text-white/10 mx-auto mb-3" />
            <p className="font-body text-sm text-white/30">No billing history yet</p>
          </div>
        )}
      </Card>
    </div>
  );
}