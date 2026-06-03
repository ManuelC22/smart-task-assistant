import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryResult,
  type UseMutationResult,
} from '@tanstack/react-query';
import {
  fetchGoogleCalendarStatus,
  initiateGoogleCalendarOAuth,
  disconnectGoogleCalendar,
  fetchGoogleCalendarEvents,
  syncGoogleCalendar,
  type GoogleCalendarConnectionStatus,
  type GoogleCalendarEvent,
  type GoogleCalendarOAuthInitResponse,
} from '../api/google-calendar.api';

// ── Query keys ─────────────────────────────────────────────────────────────────

export const googleCalendarKeys = {
  all: ['google-calendar'] as const,
  status: ['google-calendar', 'status'] as const,
  events: (from: string, to: string) => ['google-calendar', 'events', from, to] as const,
};

// ── Hooks ──────────────────────────────────────────────────────────────────────

/**
 * Fetches the current Google Calendar connection status.
 */
export function useGoogleCalendarStatus(): UseQueryResult<GoogleCalendarConnectionStatus> {
  return useQuery({
    queryKey: googleCalendarKeys.status,
    queryFn: fetchGoogleCalendarStatus,
    // Refresh status every 2 minutes to reflect sync changes
    refetchInterval: 2 * 60 * 1000,
    staleTime: 60 * 1000,
  });
}

/**
 * Fetches imported Google Calendar events for a date range.
 * Only runs when `connected` is true to avoid unnecessary requests.
 */
export function useGoogleCalendarEvents(
  from: string,
  to: string,
  enabled = true,
): UseQueryResult<GoogleCalendarEvent[]> {
  return useQuery({
    queryKey: googleCalendarKeys.events(from, to),
    queryFn: () => fetchGoogleCalendarEvents(from, to),
    enabled,
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Initiates the Google OAuth flow by getting a backend-generated auth URL
 * and redirecting the user. Tokens are never exposed to the frontend.
 *
 * Security: the OAuth URL is obtained from the backend and opened via
 * window.location.href so no tokens appear in JS memory or logs.
 */
export function useInitiateGoogleOAuth(): UseMutationResult<
  GoogleCalendarOAuthInitResponse,
  Error,
  void
> {
  return useMutation({
    mutationFn: initiateGoogleCalendarOAuth,
    onSuccess: ({ authUrl }) => {
      // Navigate to the backend-provided OAuth URL — never log the URL
      // as it may contain state parameters
      window.location.href = authUrl;
    },
  });
}

/**
 * Disconnects the Google Calendar integration.
 */
export function useDisconnectGoogleCalendar(): UseMutationResult<void, Error, void> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: disconnectGoogleCalendar,
    onSuccess: () => {
      // Invalidate status so the UI reflects disconnected state
      void queryClient.invalidateQueries({ queryKey: googleCalendarKeys.all });
    },
  });
}

/**
 * Triggers a manual sync with Google Calendar.
 */
export function useSyncGoogleCalendar(): UseMutationResult<void, Error, void> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: syncGoogleCalendar,
    onSuccess: () => {
      // Refresh status and events after sync
      void queryClient.invalidateQueries({ queryKey: googleCalendarKeys.all });
    },
  });
}
