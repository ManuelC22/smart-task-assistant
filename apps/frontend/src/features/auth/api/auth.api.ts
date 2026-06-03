import { httpClient } from '@shared/lib/http-client';
import type { UserProfile } from '@shared/types/domain';

// ── Request / Response DTOs ──────────────────────────────────────────────────

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  user: Pick<UserProfile, 'id' | 'email' | 'name' | 'onboardingCompleted'>;
}

export interface PasswordRecoveryRequestPayload {
  email: string;
}

export interface PasswordRecoveryConfirmPayload {
  token: string;
  newPassword: string;
}

// ── API calls ────────────────────────────────────────────────────────────────

export async function registerUser(payload: RegisterRequest): Promise<void> {
  await httpClient.post('/auth/register', payload);
}

export async function loginUser(payload: LoginRequest): Promise<LoginResponse> {
  const { data } = await httpClient.post<LoginResponse>('/auth/login', payload);
  return data;
}

export async function logoutUser(): Promise<void> {
  await httpClient.post('/auth/logout');
}

export async function requestPasswordRecovery(
  payload: PasswordRecoveryRequestPayload,
): Promise<void> {
  await httpClient.post('/auth/password-recovery/request', payload);
}

export async function confirmPasswordRecovery(
  payload: PasswordRecoveryConfirmPayload,
): Promise<void> {
  await httpClient.post('/auth/password-recovery/confirm', payload);
}
