import { apiClient } from './api.client';
import type { ApiResponse, User } from '@/types';

export const settingsService = {
  updateProfile: (data: { name?: string; avatar?: string }) =>
    apiClient.patch<ApiResponse<User>>('/users/me', data),

  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    apiClient.post<ApiResponse<null>>('/users/me/password', data),
};