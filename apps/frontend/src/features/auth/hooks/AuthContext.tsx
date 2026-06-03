import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  clearAccessToken,
  hasAccessToken,
  setAccessToken,
} from '@shared/lib/auth-store';
import { httpClient } from '@shared/lib/http-client';
import { loginUser, logoutUser } from '../api/auth.api';
import type { LoginRequest, LoginResponse } from '../api/auth.api';
import type { UserProfile } from '@shared/types/domain';
import { AuthContext } from './authContextDef';

// ── Types ────────────────────────────────────────────────────────────────────

export interface AuthState {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: Pick<UserProfile, 'id' | 'email' | 'name' | 'onboardingCompleted'> | null;
}

export interface AuthContextValue extends AuthState {
  login: (payload: LoginRequest) => Promise<LoginResponse>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

// ── Internal refresh response shape ─────────────────────────────────────────

interface RefreshResponse {
  accessToken: string;
  user: Pick<UserProfile, 'id' | 'email' | 'name' | 'onboardingCompleted'>;
}

// ── Provider ─────────────────────────────────────────────────────────────────

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps): React.JSX.Element {
  const [state, setState] = useState<AuthState>({
    isAuthenticated: false,
    isLoading: true,
    user: null,
  });

  const refreshSession = useCallback(async (): Promise<void> => {
    try {
      const { data } = await httpClient.post<RefreshResponse>('/auth/refresh', {});
      setAccessToken(data.accessToken);
      setState({ isAuthenticated: true, isLoading: false, user: data.user });
    } catch {
      clearAccessToken();
      setState({ isAuthenticated: false, isLoading: false, user: null });
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const login = useCallback(async (payload: LoginRequest): Promise<LoginResponse> => {
    const response = await loginUser(payload);
    setAccessToken(response.accessToken);
    setState({ isAuthenticated: true, isLoading: false, user: response.user });
    return response;
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    try {
      await logoutUser();
    } finally {
      clearAccessToken();
      setState({ isAuthenticated: false, isLoading: false, user: null });
    }
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      if (state.isAuthenticated && !hasAccessToken()) {
        setState({ isAuthenticated: false, isLoading: false, user: null });
      }
    }, 5000);
    return () => { clearInterval(interval); };
  }, [state.isAuthenticated]);

  const value = useMemo<AuthContextValue>(
    () => ({ ...state, login, logout, refreshSession }),
    [state, login, logout, refreshSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
