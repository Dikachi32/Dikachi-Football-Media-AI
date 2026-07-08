import { MigrationInterface, QueryRunner } from 'typeorm';

export class BillingTables1720000001000 implements MigrationInterface {
  name = 'BillingTables1720000001000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE "public"."subscriptions_status_enum" AS ENUM(
        'active','cancelled','past_due','trialing','incomplete'
      );
      CREATE TYPE "public"."subscriptions_plan_enum" AS ENUM(
        'free','creator','pro','agency'
      );

      CREATE TABLE "subscriptions" (
        "id"                    UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
        "userId"                UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "plan"                  "public"."subscriptions_plan_enum" NOT NULL DEFAULT 'free',
        "status"                "public"."subscriptions_status_enum" NOT NULL DEFAULT 'active',
        "stripeCustomerId"      VARCHAR(100),
        "stripeSubscriptionId"  VARCHAR(100),
        "stripePriceId"         VARCHAR(100),
        "currentPeriodStart"    TIMESTAMP,
        "renewalDate"           TIMESTAMP,
        "cancelAtPeriodEnd"     BOOLEAN NOT NULL DEFAULT false,
        "createdAt"             TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt"             TIMESTAMP NOT NULL DEFAULT now()
      );

      CREATE TYPE "public"."invoices_status_enum" AS ENUM(
        'paid','open','void','failed'
      );

      CREATE TABLE "invoices" (
        "id"              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
        "userId"          UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "stripeInvoiceId" VARCHAR(100),
        "amount"          INTEGER NOT NULL,
        "currency"        VARCHAR(10) NOT NULL DEFAULT 'usd',
        "status"          "public"."invoices_status_enum" NOT NULL DEFAULT 'open',
        "description"     VARCHAR(200),
        "invoicePdfUrl"   VARCHAR(500),
        "createdAt"       TIMESTAMP NOT NULL DEFAULT now()
      );

      CREATE INDEX "idx_subscriptions_user"    ON "subscriptions"("userId");
      CREATE INDEX "idx_subscriptions_stripe"  ON "subscriptions"("stripeSubscriptionId");
      CREATE INDEX "idx_invoices_user"         ON "invoices"("userId");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE IF EXISTS "invoices" CASCADE;
      DROP TABLE IF EXISTS "subscriptions" CASCADE;
      DROP TYPE IF EXISTS "public"."invoices_status_enum";
      DROP TYPE IF EXISTS "public"."subscriptions_status_enum";
      DROP TYPE IF EXISTS "public"."subscriptions_plan_enum";
    `);
  }
}