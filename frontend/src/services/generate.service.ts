import { apiClient } from './api.client';
import type { ApiResponse } from '@/types';
import type { GeneratedAsset } from '@/types';

export type ScriptType =
  | 'tiktok_script' | 'youtube_script' | 'facebook_post'
  | 'instagram_caption' | 'x_post' | 'blog_article'
  | 'match_preview' | 'match_review' | 'player_spotlight'
  | 'tactical_analysis' | 'transfer_news' | 'top_10_list';

export type PosterTemplate =
  | 'match_poster' | 'player_poster' | 'wallpaper'
  | 'player_card' | 'lineup' | 'result_graphic'
  | 'player_motm' | 'thumbnail';

export type VoiceAccent = 'british' | 'american' | 'african';
export type VoiceType   = 'male' | 'female';
export type VideoLength = '30s' | '60s' | '3min' | '5min' | '10min';
export type VideoFormat = 'tiktok' | 'instagram' | 'facebook' | 'youtube';

export const generateService = {
  script: (payload: {
    scriptType: ScriptType;
    matchId?: number;
    teamId?: number;
    playerId?: number;
    competitionId?: number;
    additionalContext?: string;
  }) =>
    apiClient.post<ApiResponse<GeneratedAsset>>('/generate/script', payload),

  poster: (payload: {
    template: PosterTemplate;
    matchId?: number;
    teamId?: number;
    playerId?: number;
    customText?: string;
  }) =>
    apiClient.post<ApiResponse<GeneratedAsset>>('/generate/poster', payload),

  voice: (payload: {
    text: string;
    voiceType: VoiceType;
    accent: VoiceAccent;
    format: 'mp3' | 'wav';
    matchId?: number;
  }) =>
    apiClient.post<ApiResponse<GeneratedAsset>>('/generate/voice', payload),

  analysis: (payload: {
    matchId: number;
    focusArea?: string;
  }) =>
    apiClient.post<ApiResponse<GeneratedAsset>>('/generate/analysis', payload),

  mediaPack: (payload: {
    matchId: number;
    scriptTypes: ScriptType[];
    includePoster: boolean;
    includeVoiceover: boolean;
    includeVideo: boolean;
  }) =>
    apiClient.post<ApiResponse<{ asset: GeneratedAsset; results: Record<string, unknown>; errors: string[] }>>(
      '/generate/media-pack', payload
    ),
};