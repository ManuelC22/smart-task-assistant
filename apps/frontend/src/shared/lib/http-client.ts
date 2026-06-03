import axios, {
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
  type AxiosError,
} from 'axios';
import * as Sentry from '@sentry/react';
import { clearAccessToken, getAccessToken, setAccessToken } from './auth-store';

/** Shape returned by POST /api/v1/auth/refresh */
interface RefreshResponse {
  accessToken: string;
}

/** Extends AxiosRequestConfig to track whether a request has already been retried */
interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let isRefreshing = false;
/** Queue of resolvers waiting for a new token after a concurrent 401 */
let refreshSubscribers: ((token: string) => void)[] = [];

function subscribeToRefresh(callback: (token: string) => void): void {
  refreshSubscribers.push(callback);
}

function notifySubscribers(token: string): void {
  refreshSubscribers.forEach((cb) => { cb(token); });
  refreshSubscribers = [];
}

export const httpClient: AxiosInstance = axios.create({
  baseURL: '/api/v1',
  withCredentials: true, // sends the HttpOnly refresh-token cookie automatically
  headers: {
    'Content-Type': 'application/json',
  },
});

// ── Request interceptor: attach in-memory access token ──────────────────────
httpClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig): InternalAxiosRequestConfig => {
    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Safety: never log the Authorization header or token value
    return config;
  },
  (error: AxiosError) => Promise.reject(error),
);

// ── Response interceptor: transparent silent refresh on 401 ─────────────────
httpClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    // Report unexpected errors (5xx, network, timeout) to Sentry
    const status = error.response?.status;
    if (!error.response || status === undefined || status >= 500) {
      // Network error or 5xx server error - report to Sentry
      Sentry.captureException(error, {
        tags: {
          source: 'http-client',
          errorType: error.response ? 'server_error' : 'network_error',
        },
        extra: {
          url: error.config?.url,
          method: error.config?.method,
          status: error.response?.status,
        },
      });
    }

    // Only attempt refresh once per request and only on 401
    if (
      error.response?.status !== 401 ||
      originalRequest === undefined ||
      originalRequest._retry === true
    ) {
      return Promise.reject(error);
    }

    // Skip refresh if the 401 came from the refresh endpoint itself
    if (originalRequest.url?.includes('/auth/refresh') === true) {
      clearAccessToken();
      // Redirect to login without exposing error details
      window.location.replace('/login');
      return Promise.reject(error);
    }

    if (isRefreshing) {
      // Coalesce concurrent 401s: wait for the ongoing refresh to complete
      return new Promise<AxiosResponse>((resolve) => {
        subscribeToRefresh((newToken: string) => {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          resolve(httpClient(originalRequest));
        });
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const { data } = await axios.post<RefreshResponse>(
        '/api/v1/auth/refresh',
        {},
        { withCredentials: true },
      );
      setAccessToken(data.accessToken);
      notifySubscribers(data.accessToken);

      originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
      return await httpClient(originalRequest);
    } catch {
      clearAccessToken();
      refreshSubscribers = [];
      window.location.replace('/login');
      return await Promise.reject(error);
    } finally {
      isRefreshing = false;
    }
  },
);
