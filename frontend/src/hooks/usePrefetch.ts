import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import {
  competitionsService,
  matchesService,
  teamsService,
} from '@services/competitions.service';

/**
 * Prefetch critical data when the user hovers over nav items
 * so pages feel instant when navigated to.
 */
export function usePrefetch() {
  const queryClient = useQueryClient();

  const prefetchCompetitions = useCallback(() => {
    queryClient.prefetchQuery({
      queryKey: ['competitions'],
      queryFn: () => competitionsService.getAll(),
      staleTime: 1000 * 60 * 60,
    });
  }, [queryClient]);

  const prefetchTodaysMatches = useCallback(() => {
    queryClient.prefetchQuery({
      queryKey: ['matches', 'today'],
      queryFn: () => matchesService.getToday(),
      staleTime: 1000 * 60 * 5,
    });
  }, [queryClient]);

  const prefetchMatches = useCallback(
    (params?: { competitionId?: number }) => {
      queryClient.prefetchQuery({
        queryKey: ['matches', params],
        queryFn: () => matchesService.getAll(params),
        staleTime: 1000 * 60 * 2,
      });
    },
    [queryClient]
  );

  const prefetchTeams = useCallback(
    (competitionId?: number) => {
      queryClient.prefetchQuery({
        queryKey: ['teams', { competitionId }],
        queryFn: () => teamsService.getAll({ competitionId }),
        staleTime: 1000 * 60 * 30,
      });
    },
    [queryClient]
  );

  return {
    prefetchCompetitions,
    prefetchTodaysMatches,
    prefetchMatches,
    prefetchTeams,
  };
}