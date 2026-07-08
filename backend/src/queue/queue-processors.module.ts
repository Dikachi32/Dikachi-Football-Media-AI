import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { GENERATION_QUEUE, SYNC_QUEUE } from './queue.module';
import { GenerationProcessor } from './processors/generation.processor';
import { SyncProcessor } from './processors/sync.processor';
import { MatchesModule } from '../modules/matches/matches.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    BullModule.registerQueue(
      { name: GENERATION_QUEUE },
      { name: SYNC_QUEUE },
    ),
    MatchesModule,
    NotificationsModule,
  ],
  providers: [GenerationProcessor, SyncProcessor],
})
export class QueueProcessorsModule {}