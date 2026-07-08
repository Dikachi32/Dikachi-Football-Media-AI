import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddMissingIndexes1720000002000 implements MigrationInterface {
  name = 'AddMissingIndexes1720000002000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Ensure uuid-ossp is available
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);

    // Additional performance indexes
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_matches_api_id"
        ON "matches"("apiId");

      CREATE INDEX IF NOT EXISTS "idx_assets_user_created"
        ON "generated_assets"("userId", "createdAt" DESC);

      CREATE INDEX IF NOT EXISTS "idx_credits_user_type"
        ON "credit_transactions"("userId", "transactionType");

      CREATE INDEX IF NOT EXISTS "idx_users_plan"
        ON "users"("plan");

      CREATE INDEX IF NOT EXISTS "idx_users_active"
        ON "users"("isActive");

      CREATE INDEX IF NOT EXISTS "idx_players_team"
        ON "players"("teamId");

      CREATE INDEX IF NOT EXISTS "idx_teams_competition"
        ON "teams"("competitionId");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX IF EXISTS "idx_matches_api_id";
      DROP INDEX IF EXISTS "idx_assets_user_created";
      DROP INDEX IF EXISTS "idx_credits_user_type";
      DROP INDEX IF EXISTS "idx_users_plan";
      DROP INDEX IF EXISTS "idx_users_active";
      DROP INDEX IF EXISTS "idx_players_team";
      DROP INDEX IF EXISTS "idx_teams_competition";
    `);
  }
}