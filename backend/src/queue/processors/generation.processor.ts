import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { GENERATION_QUEUE, SYNC_QUEUE } from '../queue.module';
import { GenerationJobData, SyncJobData } from '../jobs/generation.job';
import { EmailService } from '../../common/email/email.service';
import { MatchSyncService } from '../../modules/matches/match-sync.service';
import { NotificationsGateway } from '../../notifications/notifications.gateway';

@Processor(GENERATION_QUEUE)
export class GenerationProcessor extends WorkerHost {
  private readonly logger = new Logger(GenerationProcessor.name);

  constructor(
    private readonly emailService: EmailService,
    private readonly notificationsGateway: NotificationsGateway,
  ) {
    super();
  }

  async process(job: Job<GenerationJobData>): Promise<void> {
    const { userId, userEmail, userName, jobType, payload } = job.data;

    this.logger.log(`Processing ${jobType} job for user ${userId}`);

    try {
      // Notify start via WebSocket
      this.notificationsGateway.notifyUser(userId, {
        type: 'generation_started',
        jobType,
        message: `Your ${jobType.replace('_', ' ')} is being generated...`,
        timestamp: new Date().toISOString(),
      });

      // Actual heavy generation would happen here
      // For now: simulate processing delay
      await job.updateProgress(50);
      await new Promise((resolve) => setTimeout(resolve, 2000));
      await job.updateProgress(100);

      // Notify completion
      this.notificationsGateway.notifyUser(userId, {
        type: 'generation_complete',
        jobType,
        message: `Your ${jobType.replace('_', ' ')} is ready!`,
        timestamp: new Date().toISOString(),
      });

      // Email notification
      void this.emailService.sendGenerationComplete(
        userEmail,
        userName,
        jobType.replace(/_/g, ' '),
        (payload.title as string) ?? `${jobType} generation`,
      );

      this.logger.log(`Completed ${jobType} job for user ${userId}`);
    } catch (error) {
      this.logger.error(`Failed ${jobType} job for user ${userId}`, error);

      this.notificationsGateway.notifyUser(userId, {
        type: 'generation_failed',
        jobType,
        message: `Generation failed. Please try again.`,
        timestamp: new Date().toISOString(),
      });

      throw error;
    }
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job) {
    this.logger.log(`Job ${job.id} completed`);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job, error: Error) {
    this.logger.error(`Job ${job.id} failed: ${error.message}`);
  }
}