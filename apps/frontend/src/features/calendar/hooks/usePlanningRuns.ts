import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryResult,
  type UseMutationResult,
} from '@tanstack/react-query';
import type { PlanningRunResult } from '@shared/types/domain';
import { triggerPlanningRun, fetchLatestPlanningRun } from '../api/planning.api';

// ── Query keys ─────────────────────────────────────────────────────────────────

export const planningKeys = {
  all: ['planning'] as const,
  latestRun: ['planning', 'latest'] as const,
};

// ── Hooks ──────────────────────────────────────────────────────────────────────

/**
 * Fetches the latest planning run result from the backend.
 * This ensures the calendar view is populated even after a page refresh.
 */
export function useLatestPlanningRun(): UseQueryResult<PlanningRunResult | null> {
  return useQuery({
    queryKey: planningKeys.latestRun,
    queryFn: fetchLatestPlanningRun,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Triggers a new planning run and updates the cached latest result on success.
 */
export function useTriggerPlanningRun(): UseMutationResult<PlanningRunResult, Error, void> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: triggerPlanningRun,
    onSuccess: (result) => {
      // Update the cached latest run immediately so all consumers reflect
      // the new data without a separate refetch
      queryClient.setQueryData(planningKeys.latestRun, result);
    },
  });
}
