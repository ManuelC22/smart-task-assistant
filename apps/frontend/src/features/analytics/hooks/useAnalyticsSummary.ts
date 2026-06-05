import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import type { AnalyticsSummary } from '@shared/types/domain';
import { fetchAnalyticsSummary } from '../api/analytics.api';

export const analyticsSummaryKey = ['analytics', 'summary'] as const;

export function useAnalyticsSummary(): UseQueryResult<AnalyticsSummary> {
  return useQuery({
    queryKey: analyticsSummaryKey,
    queryFn: fetchAnalyticsSummary,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
