import { apiClient } from './api.client';
import type { ApiResponse, PaginatedResponse, User, GeneratedAsset } from '@/types';

export interface PlatformOverview {
  totalUsers: number;
  activeSubscriptions: number;
  totalAssetsGenerated: number;
  totalCreditsConsumed: number;
  usersByPlan: Record<string, number>;
  assetsByType: Record<string, number>;
  newUsersLast30Days: { date: string; count: number }[];
  revenueEstimateMonthly: number;
}

export interface AdminUserDetail {
  user: User;
  subscription: { plan: string; status: string; renewalDate?: string } | null;
  assetCount: number;
  creditsConsumed: number;
}

export const adminService = {
  getOverview: () =>
    apiClient.get<ApiResponse<PlatformOverview>>('/admin/overview'),

  listUsers: (params?: { page?: number; limit?: number; search?: string }) =>
    apiClient.get<PaginatedResponse<User>>('/admin/users', { params }),

  getUserDetail: (id: string) =>
    apiClient.get<ApiResponse<AdminUserDetail>>(`/admin/users/${id}`),

  updateUser: (id: string, data: { role?: string; plan?: string; credits?: number; isActive?: boolean }) =>
    apiClient.patch<ApiResponse<User>>(`/admin/users/${id}`, data),

  deactivateUser: (id: string) =>
    apiClient.patch<ApiResponse<{ message: string }>>(`/admin/users/${id}/deactivate`),

  reactivateUser: (id: string) =>
    apiClient.patch<ApiResponse<{ message: string }>>(`/admin/users/${id}/reactivate`),

  listAssets: (limit?: number) =>
    apiClient.get<ApiResponse<GeneratedAsset[]>>('/admin/assets', { params: { limit } }),

  deleteAsset: (id: string) =>
    apiClient.delete<ApiResponse<{ message: string }>>(`/admin/assets/${id}`),
};