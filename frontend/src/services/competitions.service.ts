import { apiClient } from './api.client';
import type { ApiResponse, Competition, PaginatedResponse, Match, Team, Player } from '@/types';

export const competitionsService = {
  getAll: () =>
    apiClient.get<ApiResponse<Competition[]>>('/competitions'),

  getById: (id: number) =>
    apiClient.get<ApiResponse<Competition>>(`/competitions/${id}`),
};

export const matchesService = {
  getAll: (params?: {
    competitionId?: number;
    teamId?: number;
    status?: string;
    dateFrom?: string;
    dateTo?: string;
    page?: number;
    limit?: number;
  }) => apiClient.get<PaginatedResponse<Match>>('/matches', { params }),

  getById: (id: number) =>
    apiClient.get<ApiResponse<Match>>(`/matches/${id}`),

  getToday: () =>
    apiClient.get<ApiResponse<Match[]>>('/matches/today'),

  getLive: () =>
    apiClient.get<ApiResponse<Match[]>>('/matches/live'),

  getUpcoming: (days?: number) =>
    apiClient.get<ApiResponse<Match[]>>('/matches/upcoming', { params: { days } }),

  syncToday: () =>
    apiClient.post<ApiResponse<{ message: string }>>('/matches/sync/today'),
};

export const teamsService = {
  getAll: (params?: {
    competitionId?: number;
    search?: string;
    page?: number;
    limit?: number;
  }) => apiClient.get<PaginatedResponse<Team>>('/teams', { params }),

  getById: (id: number) =>
    apiClient.get<ApiResponse<Team>>(`/teams/${id}`),
};

export const playersService = {
  getAll: (params?: {
    teamId?: number;
    position?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) => apiClient.get<PaginatedResponse<Player>>('/players', { params }),

  getById: (id: number) =>
    apiClient.get<ApiResponse<Player>>(`/players/${id}`),
};