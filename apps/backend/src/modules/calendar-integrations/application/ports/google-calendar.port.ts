export interface GoogleTokens {
  accessToken: string;
  refreshToken: string | null;
  expiresAt: Date | null;
}

export interface GoogleCalendarEvent {
  externalEventId: string;
  summary: string | null;
  startsAt: Date;
  endsAt: Date;
  isAllDay: boolean;
  isBusy: boolean;
}

export interface IGoogleCalendarPort {
  getAuthorizationUrl(state: string): string;
  exchangeCode(code: string): Promise<GoogleTokens>;
  refreshAccessToken(refreshToken: string): Promise<GoogleTokens>;
  listEvents(accessToken: string, calendarId: string, from: Date, to: Date): Promise<GoogleCalendarEvent[]>;
  getPrimaryCalendarId(accessToken: string): Promise<string>;
}

export const GOOGLE_CALENDAR_PORT = Symbol('IGoogleCalendarPort');
