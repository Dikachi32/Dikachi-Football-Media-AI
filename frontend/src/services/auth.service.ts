import { apiClient } from './api.client';

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  plan: string;
  credits: number;
  avatar?: string;
  emailVerified?: boolean;
}

interface AuthResponse {
  user: AuthUser;
  tokens: AuthTokens;
}

interface ApiAuthResponse {
  success: boolean;
  data: AuthResponse;
}

export const authService = {
  async register(data: {
    name: string;
    email: string;
    password: string;
  }): Promise<AuthResponse> {
    const response = await apiClient.post<ApiAuthResponse>('/auth/register', data);
    // Handle both wrapped { success, data: { user, tokens } } and direct { user, tokens }
    const payload = response.data?.data ?? response.data;
    if (!payload?.tokens?.accessToken) {
      throw new Error('Registration failed. Please try again.');
    }
    return payload as AuthResponse;
  },

  async login(data: {
    email: string;
    password: string;
  }): Promise<AuthResponse> {
    const response = await apiClient.post<ApiAuthResponse>('/auth/login', data);
    const payload = response.data?.data ?? response.data;
    if (!payload?.tokens?.accessToken) {
      throw new Error('Invalid email or password');
    }
    return payload as AuthResponse;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout').catch(() => {});
  },

  async forgotPassword(email: string): Promise<void> {
    await apiClient.post('/auth/forgot-password', { email });
  },

  async resetPassword(token: string, password: string): Promise<void> {
    await apiClient.post('/auth/reset-password', { token, password });
  },

  async getProfile(): Promise<AuthUser> {
    const response = await apiClient.get<{ data: AuthUser }>('/auth/profile');
    return response.data?.data ?? response.data;
  },
};