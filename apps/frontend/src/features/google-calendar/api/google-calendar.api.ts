import { httpClient } from '@shared/lib/http-client';

// ── Response shapes ────────────────────────────────────────────────────────────

export interface GoogleCalendarConnectionStatus {
  connected: boolean;
  email: string | null;
  lastSyncAt: string | null; // ISO datetime
  syncError: string | null;  // generic error code only — never raw tokens or PII
}

export interface GoogleCalendarEvent {
  id: string;
  title: string;
  startTime: string; // ISO datetime
  endTime: string;   // ISO datetime
  isAllDay: boolean;
  calendarId: string;
}

export interface GoogleCalendarOAuthInitResponse {
  /** Backend-generated OAuth URL — never handle Google tokens directly on the frontend */
  authUrl: string;
}

// ── API functions ──────────────────────────────────────────────────────────────

/**
 * Fetches current Google Calendar connection status for the authenticated user.
 */
export async function fetchGoogleCalendarStatus(): Promise<GoogleCalendarConnectionStatus> {
  const { data } = await httpClient.get<GoogleCalendarConnectionStatus>(
    '/integrations/google-calendar/status',
  );
  return data;
}

/**
 * Initiates the OAuth connection flow by requesting a backend-generated auth URL.
 * The frontend never receives or handles Google tokens directly.
 */
export async function initiateGoogleCalendarOAuth(): Promise<GoogleCalendarOAuthInitResponse> {
  const { data } = await httpClient.post<GoogleCalendarOAuthInitResponse>(
    '/integrations/google-calendar/connect',
  );
  return data;
}

/**
 * Disconnects Google Calendar integration for the authenticated user.
 */
export async function disconnectGoogleCalendar(): Promise<void> {
  await httpClient.delete('/integrations/google-calendar/disconnect');
}

/**
 * Fetches imported Google Calendar events for a date range.
 * Dates should be ISO date strings (YYYY-MM-DD).
 */
export async function fetchGoogleCalendarEvents(
  from: string,
  to: string,
): Promise<GoogleCalendarEvent[]> {
  const params = new URLSearchParams({ from, to });
  const { data } = await httpClient.get<GoogleCalendarEvent[]>(
    `/integrations/google-calendar/events?${params.toString()}`,
  );
  return data;
}

/**
 * Triggers a manual sync with Google Calendar.
 */
export async function syncGoogleCalendar(): Promise<void> {
  await httpClient.post('/integrations/google-calendar/sync');
}
