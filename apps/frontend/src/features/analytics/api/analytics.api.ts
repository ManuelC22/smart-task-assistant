import { httpClient } from '@shared/lib/http-client';
import type { LifeBalanceData } from '@shared/types/domain';

export async function fetchLifeBalance(): Promise<LifeBalanceData> {
  const { data } = await httpClient.get<LifeBalanceData>('/analytics/life-balance');
  return data;
}
