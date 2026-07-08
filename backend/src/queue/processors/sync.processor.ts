import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { SYNC_QUEUE } from '../queue.module';
import { SyncJobData } from '../jobs/generation.job';
import { MatchSyncService } from '../../modules/matches/match-sync.service';

@Processor(SYNC_QUEUE)
export class SyncProcessor extends WorkerHost {
  private readonly logger = new Logger(SyncProcessor.name);

  constructor(private readonly matchSyncService: MatchSyncService) {
    super();
  }

  async process(job: Job<SyncJobData>): Promise<void> {
    const { competitionApiId, season } = job.data;
    this.logger.log(`Syncing competition ${competitionApiId} season ${season}`);

    const count = await this.matchSyncService.syncFixturesForCompetition(
      competitionApiId,
      season,
    );

    this.logger.log(`Sync complete: ${count} fixtures`);
  }
}