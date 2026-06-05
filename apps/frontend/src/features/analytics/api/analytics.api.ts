import { httpClient } from '@shared/lib/http-client';
import type {
  LifeBalanceData,
  AnalyticsSummary,
  PlanningRunsHistoryPage,
} from '@shared/types/domain';

export async function fetchLifeBalance(): Promise<LifeBalanceData> {
  const { data } = await httpClient.get<LifeBalanceData>('/analytics/life-balance');
  return data;
}

export async function fetchAnalyticsSummary(): Promise<AnalyticsSummary> {
  const { data } = await httpClient.get<AnalyticsSummary>('/analytics/summary');
  return data;
}

export interface FetchPlanningRunsParams {
  page?: number;
  pageSize?: number;
}

export async function fetchPlanningRuns(
  params: FetchPlanningRunsParams = {},
): Promise<PlanningRunsHistoryPage> {
  const { data } = await httpClient.get<PlanningRunsHistoryPage>('/analytics/planning-runs', {
    params: { page: params.page ?? 1, pageSize: params.pageSize ?? 10 },
  });
  return data;
}
