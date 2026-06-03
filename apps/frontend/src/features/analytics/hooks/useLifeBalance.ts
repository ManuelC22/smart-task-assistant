import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import type { LifeBalanceData } from '@shared/types/domain';
import { fetchLifeBalance } from '../api/analytics.api';

export const analyticsKeys = {
  lifeBalance: ['analytics', 'life-balance'] as const,
};

export function useLifeBalance(): UseQueryResult<LifeBalanceData> {
  return useQuery({
    queryKey: analyticsKeys.lifeBalance,
    queryFn: fetchLifeBalance,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
