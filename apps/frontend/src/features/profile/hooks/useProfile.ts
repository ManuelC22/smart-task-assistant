import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchCurrentUser, updateUserProfile, type UpdateProfilePayload } from '../api/profile.api';
import type { UserProfile } from '@shared/types/domain';

const PROFILE_QUERY_KEY = ['user', 'profile'] as const;

export function useProfile(): {
  profile: UserProfile | undefined;
  isLoading: boolean;
  error: Error | null;
} {
  const { data, isLoading, error } = useQuery({
    queryKey: PROFILE_QUERY_KEY,
    queryFn: fetchCurrentUser,
    staleTime: 5 * 60 * 1000,
  });

  return { profile: data, isLoading, error };
}

export function useUpdateProfile(): {
  updateProfile: (payload: UpdateProfilePayload) => Promise<UserProfile>;
  isPending: boolean;
  error: Error | null;
} {
  const queryClient = useQueryClient();

  const { mutateAsync, isPending, error } = useMutation({
    mutationFn: updateUserProfile,
    onSuccess: (updated) => {
      queryClient.setQueryData<UserProfile>(PROFILE_QUERY_KEY, updated);
    },
  });

  return {
    updateProfile: mutateAsync,
    isPending,
    error,
  };
}
