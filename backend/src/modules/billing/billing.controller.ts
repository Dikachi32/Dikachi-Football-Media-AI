import {
  Controller,
  Post,
  Get,
  Body,
  Req,
  Res,
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { Request as ExpressRequest, Response } from 'express';
import { ApiBearerAuth, ApiTags, ApiExcludeEndpoint } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { BillingService } from './billing.service';
import { CreateCheckoutDto } from './dto/billing.dto';

@ApiTags('Billing')
@Controller('billing')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Post('checkout')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async createCheckout(
    @Body() dto: CreateCheckoutDto,
    @Request() req: { user: { id: string } },
  ) {
    const data = await this.billingService.createCheckoutSession(
      req.user.id,
      dto.plan,
    );
    return { success: true, data };
  }

  @Post('portal')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async createPortal(@Request() req: { user: { id: string } }) {
    const data = await this.billingService.createPortalSession(req.user.id);
    return { success: true, data };
  }

  @Get('subscription')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async getSubscription(@Request() req: { user: { id: string } }) {
    const data = await this.billingService.getSubscription(req.user.id);
    return { success: true, data };
  }

  @Get('invoices')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  async getInvoices(@Request() req: { user: { id: string } }) {
    const data = await this.billingService.getInvoices(req.user.id);
    return { success: true, data };
  }

  // Stripe webhook — no auth, verified via signature
  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  @ApiExcludeEndpoint()
  async webhook(
    @Req() req: ExpressRequest & { rawBody?: Buffer },
    @Res() res: Response,
  ) {
    const signature = req.headers['stripe-signature'] as string;
    try {
      await this.billingService.handleWebhook(
        req.rawBody as Buffer,
        signature,
      );
      res.status(200).json({ received: true });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  }
}