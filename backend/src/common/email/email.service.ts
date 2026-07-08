import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

@Injectable()
export class EmailService {
  private readonly transporter: Transporter;
  private readonly from: string;
  private readonly logger = new Logger(EmailService.name);

  constructor(private readonly configService: ConfigService) {
    this.from = this.configService.get<string>(
      'EMAIL_FROM',
      'noreply@dikachifootballmedia.ai',
    );

    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('SMTP_HOST', 'smtp.gmail.com'),
      port: this.configService.get<number>('SMTP_PORT', 587),
      secure: false,
      auth: {
        user: this.configService.get<string>('SMTP_USER'),
        pass: this.configService.get<string>('SMTP_PASS'),
      },
    });
  }

  async send(options: SendEmailOptions): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: `"Dikachi Football Media AI" <${this.from}>`,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text ?? options.subject,
      });
      this.logger.log(`Email sent to ${options.to}: ${options.subject}`);
    } catch (error) {
      this.logger.error(`Failed to send email to ${options.to}`, error);
      // Non-blocking — do not throw; log and continue
    }
  }

  // ── Email templates ─────────────────────────────────────────────────────

  async sendWelcome(to: string, name: string): Promise<void> {
    await this.send({
      to,
      subject: 'Welcome to Dikachi Football Media AI ⚽',
      html: `
        <div style="font-family: Inter, sans-serif; background: #0B0F19; color: #F8FAFC; padding: 40px; border-radius: 16px; max-width: 600px; margin: 0 auto;">
          <div style="text-align: center; margin-bottom: 32px;">
            <div style="display: inline-block; width: 48px; height: 48px; background: #3B82F6; border-radius: 12px; line-height: 48px; font-size: 24px; font-weight: 900; color: white;">D</div>
          </div>
          <h1 style="font-size: 24px; font-weight: 700; margin-bottom: 8px;">Welcome, ${name}! ⚽</h1>
          <p style="color: rgba(255,255,255,0.5); margin-bottom: 24px;">You now have access to the world's most powerful football media platform.</p>
          <div style="background: #1B2430; border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 20px; margin-bottom: 24px;">
            <p style="font-size: 13px; color: rgba(255,255,255,0.6); margin: 0 0 8px;">Your free account includes:</p>
            <ul style="color: rgba(255,255,255,0.5); font-size: 13px; margin: 0; padding-left: 20px;">
              <li>50 free credits</li>
              <li>Match research &amp; analysis</li>
              <li>Script generation</li>
              <li>Football content templates</li>
            </ul>
          </div>
          <a href="${this.configService.get('FRONTEND_URL')}/dashboard" style="display: block; background: #3B82F6; color: white; text-align: center; padding: 14px 24px; border-radius: 12px; text-decoration: none; font-weight: 600; font-size: 15px;">Start Creating Content →</a>
          <p style="color: rgba(255,255,255,0.2); font-size: 11px; text-align: center; margin-top: 24px;">Intelligence Behind Every Match · Dikachi Football Media AI</p>
        </div>
      `,
    });
  }

  async sendEmailVerification(
    to: string,
    name: string,
    token: string,
  ): Promise<void> {
    const verifyUrl = `${this.configService.get('FRONTEND_URL')}/auth/verify-email?token=${token}`;
    await this.send({
      to,
      subject: 'Verify your email — Dikachi Football Media AI',
      html: `
        <div style="font-family: Inter, sans-serif; background: #0B0F19; color: #F8FAFC; padding: 40px; border-radius: 16px; max-width: 600px; margin: 0 auto;">
          <h1 style="font-size: 22px; font-weight: 700; margin-bottom: 8px;">Verify your email, ${name}</h1>
          <p style="color: rgba(255,255,255,0.5); margin-bottom: 24px;">Click the button below to verify your email address and activate your account.</p>
          <a href="${verifyUrl}" style="display: block; background: #3B82F6; color: white; text-align: center; padding: 14px 24px; border-radius: 12px; text-decoration: none; font-weight: 600; font-size: 15px;">Verify Email Address</a>
          <p style="color: rgba(255,255,255,0.3); font-size: 12px; margin-top: 16px;">This link expires in 24 hours. If you did not create an account, ignore this email.</p>
        </div>
      `,
    });
  }

  async sendPasswordReset(
    to: string,
    name: string,
    token: string,
  ): Promise<void> {
    const resetUrl = `${this.configService.get('FRONTEND_URL')}/auth/reset-password?token=${token}`;
    await this.send({
      to,
      subject: 'Reset your password — Dikachi Football Media AI',
      html: `
        <div style="font-family: Inter, sans-serif; background: #0B0F19; color: #F8FAFC; padding: 40px; border-radius: 16px; max-width: 600px; margin: 0 auto;">
          <h1 style="font-size: 22px; font-weight: 700; margin-bottom: 8px;">Reset your password</h1>
          <p style="color: rgba(255,255,255,0.5); margin-bottom: 24px;">Hi ${name}, click the button below to set a new password. This link expires in 1 hour.</p>
          <a href="${resetUrl}" style="display: block; background: #3B82F6; color: white; text-align: center; padding: 14px 24px; border-radius: 12px; text-decoration: none; font-weight: 600; font-size: 15px;">Reset Password</a>
          <p style="color: rgba(255,255,255,0.3); font-size: 12px; margin-top: 16px;">If you did not request a password reset, ignore this email. Your password will not change.</p>
        </div>
      `,
    });
  }

  async sendGenerationComplete(
    to: string,
    name: string,
    assetType: string,
    assetTitle: string,
  ): Promise<void> {
    await this.send({
      to,
      subject: `Your ${assetType} is ready — Dikachi Football Media AI`,
      html: `
        <div style="font-family: Inter, sans-serif; background: #0B0F19; color: #F8FAFC; padding: 40px; border-radius: 16px; max-width: 600px; margin: 0 auto;">
          <h1 style="font-size: 22px; font-weight: 700; margin-bottom: 8px;">Your ${assetType} is ready ✅</h1>
          <p style="color: rgba(255,255,255,0.5); margin-bottom: 16px;">Hi ${name}, your content has been generated and is ready to download.</p>
          <div style="background: #1B2430; border: 1px solid rgba(16,185,129,0.2); border-radius: 12px; padding: 16px; margin-bottom: 24px;">
            <p style="font-size: 13px; color: rgba(255,255,255,0.4); margin: 0 0 4px;">Asset</p>
            <p style="font-size: 15px; font-weight: 600; color: #F8FAFC; margin: 0;">${assetTitle}</p>
          </div>
          <a href="${this.configService.get('FRONTEND_URL')}/downloads" style="display: block; background: #10B981; color: white; text-align: center; padding: 14px 24px; border-radius: 12px; text-decoration: none; font-weight: 600; font-size: 15px;">View in Downloads</a>
        </div>
      `,
    });
  }

  async sendLowCreditsWarning(
    to: string,
    name: string,
    remaining: number,
  ): Promise<void> {
    await this.send({
      to,
      subject: `Low credits warning — ${remaining} credits remaining`,
      html: `
        <div style="font-family: Inter, sans-serif; background: #0B0F19; color: #F8FAFC; padding: 40px; border-radius: 16px; max-width: 600px; margin: 0 auto;">
          <h1 style="font-size: 22px; font-weight: 700; margin-bottom: 8px;">You're running low on credits ⚡</h1>
          <p style="color: rgba(255,255,255,0.5); margin-bottom: 24px;">Hi ${name}, you have <strong style="color: #F59E0B;">${remaining} credits</strong> remaining. Upgrade your plan to keep generating football content.</p>
          <a href="${this.configService.get('FRONTEND_URL')}/billing" style="display: block; background: #F59E0B; color: #0B0F19; text-align: center; padding: 14px 24px; border-radius: 12px; text-decoration: none; font-weight: 700; font-size: 15px;">Upgrade Plan →</a>
        </div>
      `,
    });
  }
}