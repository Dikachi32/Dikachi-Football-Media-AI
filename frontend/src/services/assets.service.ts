import { apiClient } from './api.client';
import type { ApiResponse, PaginatedResponse, GeneratedAsset, AssetType } from '@/types';

export const assetsService = {
  getAll: (params?: { type?: AssetType; page?: number; limit?: number }) =>
    apiClient.get<PaginatedResponse<GeneratedAsset>>('/assets', { params }),

  getById: (id: string) =>
    apiClient.get<ApiResponse<GeneratedAsset>>(`/assets/${id}`),

  getSummary: () =>
    apiClient.get<ApiResponse<{ total: number; byType: Record<string, number>; creditsUsed: number }>>('/assets/summary'),

  trackDownload: (id: string) =>
    apiClient.post<ApiResponse<null>>(`/assets/${id}/download`),

  delete: (id: string) =>
    apiClient.delete<ApiResponse<{ message: string }>>(`/assets/${id}`),
};