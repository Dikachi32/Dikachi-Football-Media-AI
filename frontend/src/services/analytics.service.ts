import { apiClient } from './api.client';
import type { ApiResponse } from '@/types';

export interface AnalyticsSummary {
  totalAssets: number;
  creditsUsed: number;
  creditsRemaining: number;
  byType: Record<string, number>;
  last30Days: { date: string; count: number }[];
  topAssetType: string | null;
}

export const analyticsService = {
  getSummary: () =>
    apiClient.get<ApiResponse<AnalyticsSummary>>('/analytics/summary'),
};