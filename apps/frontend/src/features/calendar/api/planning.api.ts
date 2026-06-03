import { httpClient } from '@shared/lib/http-client';
import type { PlanningRunResult } from '@shared/types/domain';

/**
 * Triggers a new planning run on the backend and returns the result.
 */
export async function triggerPlanningRun(): Promise<PlanningRunResult> {
  const { data } = await httpClient.post<PlanningRunResult>('/planning/run');
  return data;
}

/**
 * Fetches a specific planning run by ID.
 */
export async function fetchPlanningRun(id: string): Promise<PlanningRunResult> {
  const { data } = await httpClient.get<PlanningRunResult>(`/planning/runs/${id}`);
  return data;
}

/**
 * Fetches the most recent planning run for the authenticated user.
 * Returns null when no run exists yet (new users).
 */
export async function fetchLatestPlanningRun(): Promise<PlanningRunResult | null> {
  try {
    const { data } = await httpClient.get<PlanningRunResult>('/planning/runs/latest');
    return data;
  } catch (err: unknown) {
    // 404 means no planning run exists yet — treat as empty state, not error
    if (
      err !== null &&
      typeof err === 'object' &&
      'response' in err &&
      (err as { response?: { status?: number } }).response?.status === 404
    ) {
      return null;
    }
    throw err;
  }
}
