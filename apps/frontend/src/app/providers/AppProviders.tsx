import React from 'react';
import { QueryClient, QueryClientProvider, QueryCache } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import * as Sentry from '@sentry/react';
import { AuthProvider } from '@features/auth/hooks/AuthContext';

const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => {
      // Only report unexpected errors (5xx, network) to Sentry
      // Don't report 4xx business errors (validation, not found, etc.)
      if (error instanceof AxiosError) {
        const status = error.response?.status ?? 500;
        if (status >= 500) {
          Sentry.captureException(error, {
            tags: {
              source: 'react-query',
              errorType: 'query_error',
            },
            extra: {
              queryKey: query.queryKey,
              status,
            },
          });
        }
      } else {
        // Non-HTTP errors (parsing, etc.)
        Sentry.captureException(error, {
          tags: {
            source: 'react-query',
            errorType: 'non_http_error',
          },
          extra: {
            queryKey: query.queryKey,
          },
        });
      }
    },
  }),
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 60_000,
    },
  },
});

interface AppProvidersProps {
  children: React.ReactNode;
}

export function AppProviders({ children }: AppProvidersProps): React.JSX.Element {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>{children}</AuthProvider>
    </QueryClientProvider>
  );
}
