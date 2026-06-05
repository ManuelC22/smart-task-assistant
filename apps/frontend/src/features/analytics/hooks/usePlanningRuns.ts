import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import type { PlanningRunsHistoryPage } from '@shared/types/domain';
import { fetchPlanningRuns } from '../api/analytics.api';

interface UsePlanningRunsOptions {
  page?: number;
  pageSize?: number;
}

export function planningRunsKey(page: number, pageSize: number): readonly unknown[] {
  return ['analytics', 'planning-runs', page, pageSize] as const;
}

export function usePlanningRuns(
  options: UsePlanningRunsOptions = {},
): UseQueryResult<PlanningRunsHistoryPage> {
  const page = options.page ?? 1;
  const pageSize = options.pageSize ?? 10;

  return useQuery({
    queryKey: planningRunsKey(page, pageSize),
    queryFn: () => fetchPlanningRuns({ page, pageSize }),
    staleTime: 2 * 60 * 1000, // 2 minutes — runs change more frequently
  });
}
