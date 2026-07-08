import { useQuery } from '@tanstack/react-query';
import {
  competitionsService,
  matchesService,
  teamsService,
  playersService,
} from '@services/competitions.service';

// ── Competitions ──────────────────────────────────────────────────────────────

export function useCompetitions() {
  return useQuery({
    queryKey: ['competitions'],
    queryFn: () => competitionsService.getAll(),
    staleTime: 1000 * 60 * 60, // 1 hour — competitions rarely change
    select: (res) => res.data,
  });
}

export function useCompetition(id: number) {
  return useQuery({
    queryKey: ['competitions', id],
    queryFn: () => competitionsService.getById(id),
    enabled: !!id,
    select: (res) => res.data,
  });
}

// ── Matches ───────────────────────────────────────────────────────────────────

export function useMatches(params?: {
  competitionId?: number;
  teamId?: number;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}) {
  return useQuery({
    queryKey: ['matches', params],
    queryFn: () => matchesService.getAll(params),
    staleTime: 1000 * 60 * 2,
  });
}

export function useMatch(id: number) {
  return useQuery({
    queryKey: ['matches', id],
    queryFn: () => matchesService.getById(id),
    enabled: !!id,
    select: (res) => res.data,
  });
}

export function useTodaysMatches() {
  return useQuery({
    queryKey: ['matches', 'today'],
    queryFn: () => matchesService.getToday(),
    staleTime: 1000 * 60 * 5,
    refetchInterval: 1000 * 60 * 5, // auto-refresh every 5 min
    select: (res) => res.data,
  });
}

export function useLiveMatches() {
  return useQuery({
    queryKey: ['matches', 'live'],
    queryFn: () => matchesService.getLive(),
    staleTime: 0,
    refetchInterval: 1000 * 60, // refresh every 60 seconds
    select: (res) => res.data,
  });
}

export function useUpcomingMatches(days?: number) {
  return useQuery({
    queryKey: ['matches', 'upcoming', days],
    queryFn: () => matchesService.getUpcoming(days),
    staleTime: 1000 * 60 * 10,
    select: (res) => res.data,
  });
}

// ── Teams ─────────────────────────────────────────────────────────────────────

export function useTeams(params?: {
  competitionId?: number;
  search?: string;
  page?: number;
  limit?: number;
}) {
  return useQuery({
    queryKey: ['teams', params],
    queryFn: () => teamsService.getAll(params),
    staleTime: 1000 * 60 * 30,
  });
}

export function useTeam(id: number) {
  return useQuery({
    queryKey: ['teams', id],
    queryFn: () => teamsService.getById(id),
    enabled: !!id,
    select: (res) => res.data,
  });
}

// ── Players ───────────────────────────────────────────────────────────────────

export function usePlayers(params?: {
  teamId?: number;
  position?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  return useQuery({
    queryKey: ['players', params],
    queryFn: () => playersService.getAll(params),
    staleTime: 1000 * 60 * 30,
  });
}

export function usePlayer(id: number) {
  return useQuery({
    queryKey: ['players', id],
    queryFn: () => playersService.getById(id),
    enabled: !!id,
    select: (res) => res.data,
  });
}