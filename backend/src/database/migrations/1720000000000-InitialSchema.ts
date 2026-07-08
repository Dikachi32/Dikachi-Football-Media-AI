import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1720000000000 implements MigrationInterface {
  name = 'InitialSchema1720000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Users
    await queryRunner.query(`
      CREATE TYPE "public"."users_role_enum" AS ENUM('user','pro','agency','admin');
      CREATE TYPE "public"."users_plan_enum" AS ENUM('free','creator','pro','agency');

      CREATE TABLE "users" (
        "id"                       UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
        "name"                     VARCHAR(100)  NOT NULL,
        "email"                    VARCHAR(255)  NOT NULL UNIQUE,
        "password"                 VARCHAR       NOT NULL,
        "role"                     "public"."users_role_enum"  NOT NULL DEFAULT 'user',
        "plan"                     "public"."users_plan_enum"  NOT NULL DEFAULT 'free',
        "credits"                  INTEGER       NOT NULL DEFAULT 50,
        "avatar"                   VARCHAR(500),
        "emailVerified"            BOOLEAN       NOT NULL DEFAULT false,
        "emailVerificationToken"   VARCHAR(500),
        "passwordResetToken"       VARCHAR(500),
        "passwordResetExpires"     TIMESTAMP,
        "refreshToken"             VARCHAR(500),
        "isActive"                 BOOLEAN       NOT NULL DEFAULT true,
        "createdAt"                TIMESTAMP     NOT NULL DEFAULT now(),
        "updatedAt"                TIMESTAMP     NOT NULL DEFAULT now()
      );
    `);

    // Competitions
    await queryRunner.query(`
      CREATE TYPE "public"."competitions_type_enum" AS ENUM('league','cup','international');

      CREATE TABLE "competitions" (
        "id"          SERIAL PRIMARY KEY,
        "apiId"       INTEGER,
        "name"        VARCHAR(100)  NOT NULL,
        "country"     VARCHAR(100),
        "flag"        VARCHAR(10),
        "logo"        VARCHAR(500),
        "type"        "public"."competitions_type_enum" NOT NULL DEFAULT 'league',
        "season"      VARCHAR(10),
        "isActive"    BOOLEAN  NOT NULL DEFAULT true,
        "sortOrder"   INTEGER  NOT NULL DEFAULT 0,
        "createdAt"   TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt"   TIMESTAMP NOT NULL DEFAULT now()
      );
    `);

    // Teams
    await queryRunner.query(`
      CREATE TABLE "teams" (
        "id"               SERIAL PRIMARY KEY,
        "apiId"            INTEGER,
        "name"             VARCHAR(150) NOT NULL,
        "shortName"        VARCHAR(50),
        "logo"             VARCHAR(500),
        "country"          VARCHAR(100),
        "founded"          INTEGER,
        "stadium"          VARCHAR(200),
        "stadiumCapacity"  INTEGER,
        "competitionId"    INTEGER REFERENCES "competitions"("id") ON DELETE SET NULL,
        "recentForm"       VARCHAR(20),
        "statistics"       JSONB,
        "isActive"         BOOLEAN NOT NULL DEFAULT true,
        "createdAt"        TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt"        TIMESTAMP NOT NULL DEFAULT now()
      );
    `);

    // Players
    await queryRunner.query(`
      CREATE TABLE "players" (
        "id"            SERIAL PRIMARY KEY,
        "apiId"         INTEGER,
        "name"          VARCHAR(150) NOT NULL,
        "firstname"     VARCHAR(150),
        "lastname"      VARCHAR(150),
        "age"           INTEGER,
        "nationality"   VARCHAR(100),
        "photo"         VARCHAR(500),
        "position"      VARCHAR(50),
        "number"        INTEGER,
        "height"        VARCHAR(20),
        "weight"        VARCHAR(20),
        "teamId"        INTEGER REFERENCES "teams"("id") ON DELETE SET NULL,
        "statistics"    JSONB,
        "isActive"      BOOLEAN NOT NULL DEFAULT true,
        "createdAt"     TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt"     TIMESTAMP NOT NULL DEFAULT now()
      );
    `);

    // Matches
    await queryRunner.query(`
      CREATE TYPE "public"."matches_status_enum" AS ENUM(
        'scheduled','live','finished','postponed','cancelled',
        'halftime','extra_time','penalties'
      );

      CREATE TABLE "matches" (
        "id"              SERIAL PRIMARY KEY,
        "apiId"           INTEGER UNIQUE,
        "competitionId"   INTEGER REFERENCES "competitions"("id") ON DELETE SET NULL,
        "homeTeamId"      INTEGER REFERENCES "teams"("id") ON DELETE SET NULL,
        "awayTeamId"      INTEGER REFERENCES "teams"("id") ON DELETE SET NULL,
        "homeScore"       INTEGER,
        "awayScore"       INTEGER,
        "homeScoreHT"     INTEGER,
        "awayScoreHT"     INTEGER,
        "matchDate"       TIMESTAMP,
        "venue"           VARCHAR(200),
        "referee"         VARCHAR(100),
        "round"           VARCHAR(50),
        "status"          "public"."matches_status_enum" NOT NULL DEFAULT 'scheduled',
        "elapsed"         INTEGER,
        "statistics"      JSONB,
        "lineups"         JSONB,
        "events"          JSONB,
        "lastSyncedAt"    TIMESTAMP,
        "createdAt"       TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt"       TIMESTAMP NOT NULL DEFAULT now()
      );
    `);

    // Generated Assets
    await queryRunner.query(`
      CREATE TYPE "public"."generated_assets_type_enum" AS ENUM(
        'script','poster','thumbnail','voiceover','video',
        'social_post','analysis','media_pack','report',
        'wallpaper','lineup','player_motm','result_card'
      );

      CREATE TABLE "generated_assets" (
        "id"            UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
        "userId"        UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "matchId"       INTEGER REFERENCES "matches"("id") ON DELETE SET NULL,
        "type"          "public"."generated_assets_type_enum" NOT NULL,
        "title"         VARCHAR(300) NOT NULL,
        "content"       TEXT,
        "fileUrl"       VARCHAR(1000),
        "metadata"      JSONB,
        "creditsCost"   INTEGER NOT NULL DEFAULT 0,
        "downloadCount" INTEGER NOT NULL DEFAULT 0,
        "createdAt"     TIMESTAMP NOT NULL DEFAULT now()
      );
    `);

    // Credit Transactions
    await queryRunner.query(`
      CREATE TYPE "public"."credit_transactions_transactiontype_enum" AS ENUM(
        'purchase','consume','refund','bonus','welcome'
      );

      CREATE TABLE "credit_transactions" (
        "id"              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
        "userId"          UUID NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "amount"          INTEGER NOT NULL,
        "transactionType" "public"."credit_transactions_transactiontype_enum" NOT NULL,
        "description"     VARCHAR(500) NOT NULL,
        "assetType"       VARCHAR(100),
        "createdAt"       TIMESTAMP NOT NULL DEFAULT now()
      );
    `);

    // Indexes
    await queryRunner.query(`
      CREATE INDEX "idx_users_email"            ON "users"("email");
      CREATE INDEX "idx_matches_date"           ON "matches"("matchDate");
      CREATE INDEX "idx_matches_status"         ON "matches"("status");
      CREATE INDEX "idx_matches_competition"    ON "matches"("competitionId");
      CREATE INDEX "idx_matches_home_team"      ON "matches"("homeTeamId");
      CREATE INDEX "idx_matches_away_team"      ON "matches"("awayTeamId");
      CREATE INDEX "idx_assets_user"            ON "generated_assets"("userId");
      CREATE INDEX "idx_assets_type"            ON "generated_assets"("type");
      CREATE INDEX "idx_assets_created"         ON "generated_assets"("createdAt");
      CREATE INDEX "idx_credits_user"           ON "credit_transactions"("userId");
      CREATE INDEX "idx_teams_apiid"            ON "teams"("apiId");
      CREATE INDEX "idx_players_apiid"          ON "players"("apiId");
      CREATE INDEX "idx_competitions_apiid"     ON "competitions"("apiId");

      CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE IF EXISTS "credit_transactions" CASCADE;
      DROP TABLE IF EXISTS "generated_assets" CASCADE;
      DROP TABLE IF EXISTS "matches" CASCADE;
      DROP TABLE IF EXISTS "players" CASCADE;
      DROP TABLE IF EXISTS "teams" CASCADE;
      DROP TABLE IF EXISTS "competitions" CASCADE;
      DROP TABLE IF EXISTS "users" CASCADE;
      DROP TYPE IF EXISTS "public"."credit_transactions_transactiontype_enum";
      DROP TYPE IF EXISTS "public"."generated_assets_type_enum";
      DROP TYPE IF EXISTS "public"."matches_status_enum";
      DROP TYPE IF EXISTS "public"."competitions_type_enum";
      DROP TYPE IF EXISTS "public"."users_role_enum";
      DROP TYPE IF EXISTS "public"."users_plan_enum";
    `);
  }
}