import { useQuery } from '@tanstack/react-query';
import { analyticsService } from '@services/analytics.service';

export function useAnalyticsSummary() {
  return useQuery({
    queryKey: ['analytics', 'summary'],
    queryFn: () => analyticsService.getSummary(),
    select: (res) => res.data,
    staleTime: 1000 * 60 * 2,
  });
}