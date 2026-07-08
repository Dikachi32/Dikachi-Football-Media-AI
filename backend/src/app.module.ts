import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { CacheModule } from '@nestjs/cache-manager';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { MatchesModule } from './modules/matches/matches.module';
import { TeamsModule } from './modules/teams/teams.module';
import { PlayersModule } from './modules/players/players.module';
import { CompetitionsModule } from './modules/competitions/competitions.module';
import { GenerateModule } from './modules/generate/generate.module';
import { CreditsModule } from './modules/credits/credits.module';
import { BillingModule } from './modules/billing/billing.module';
import { AssetsModule } from './modules/assets/assets.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { AdminModule } from './modules/admin/admin.module';
import { StorageModule } from './storage/storage.module';
import { AiModule } from './ai/ai.module';
import { FootballModule } from './football/football.module';
import { RedisModule } from './redis/redis.module';
import { EmailModule } from './common/email/email.module';
import { NotificationsModule } from './notifications/notifications.module';
import { QueueModule } from './queue/queue.module';
import { QueueProcessorsModule } from './queue/queue-processors.module';
import { HealthModule } from './common/health/health.module';
import { databaseConfig } from './config/database.config';

@Module({
  imports: [
    // ── Config ──────────────────────────────────────────────────────────────
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }),

    // ── Database ─────────────────────────────────────────────────────────────
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: databaseConfig,
    }),

    // ── Rate limiting ────────────────────────────────────────────────────────
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => [
        {
          ttl: config.get<number>('THROTTLE_TTL', 60) * 1000,
          limit: config.get<number>('THROTTLE_LIMIT', 100),
        },
      ],
    }),

    // ── Cache (in-memory) ────────────────────────────────────────────────────
    // Redis caching is handled directly by RedisService (ioredis) in
    // football-research.service.ts and redis/redis.service.ts.
    // CacheModule here is kept as a lightweight in-memory fallback only
    // so NestJS @UseInterceptors(CacheInterceptor) still resolves if used.
    CacheModule.register({
      isGlobal: true,
      ttl: 300,
    }),

    // ── Infrastructure ───────────────────────────────────────────────────────
    RedisModule,
    StorageModule,
    AiModule,
    FootballModule,
    EmailModule,
    NotificationsModule,
    QueueModule,
    QueueProcessorsModule,
    HealthModule,

    // ── Feature modules ──────────────────────────────────────────────────────
    AuthModule,
    UsersModule,
    CompetitionsModule,
    TeamsModule,
    PlayersModule,
    MatchesModule,
    GenerateModule,
    CreditsModule,
    BillingModule,
    AssetsModule,
    AnalyticsModule,
    AdminModule,
  ],
})
export class AppModule {}