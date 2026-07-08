export interface GenerationJobData {
  userId: string;
  userEmail: string;
  userName: string;
  jobType: 'media_pack' | 'video' | 'voiceover';
  payload: Record<string, unknown>;
}

export interface SyncJobData {
  competitionApiId: number;
  season: number;
}

export const GENERATION_JOB = 'generate';
export const SYNC_JOB = 'sync-fixtures';