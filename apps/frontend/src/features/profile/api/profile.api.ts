import { httpClient } from '@shared/lib/http-client';
import type { UserProfile } from '@shared/types/domain';

export interface UpdateProfilePayload {
  name: string;
  timezone: string;
  language: string;
}

export async function fetchCurrentUser(): Promise<UserProfile> {
  const { data } = await httpClient.get<UserProfile>('/users/me');
  return data;
}

export async function updateUserProfile(payload: UpdateProfilePayload): Promise<UserProfile> {
  const { data } = await httpClient.patch<UserProfile>('/users/me/profile', payload);
  return data;
}
