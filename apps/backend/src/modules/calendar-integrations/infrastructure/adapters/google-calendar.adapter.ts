import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { google, Auth } from 'googleapis';
import { IGoogleCalendarPort, GoogleTokens, GoogleCalendarEvent } from '../../application/ports/google-calendar.port';

const SCOPES = [
  'https://www.googleapis.com/auth/calendar.readonly',
];

@Injectable()
export class GoogleCalendarAdapter implements IGoogleCalendarPort {
  private readonly clientId: string;
  private readonly clientSecret: string;
  private readonly redirectUri: string;

  constructor(private readonly configService: ConfigService) {
    this.clientId = this.configService.getOrThrow<string>('GOOGLE_CLIENT_ID');
    this.clientSecret = this.configService.getOrThrow<string>('GOOGLE_CLIENT_SECRET');
    this.redirectUri = this.configService.getOrThrow<string>('GOOGLE_REDIRECT_URI');
  }

  private createOAuth2Client(): Auth.OAuth2Client {
    return new google.auth.OAuth2(this.clientId, this.clientSecret, this.redirectUri);
  }

  getAuthorizationUrl(state: string): string {
    const auth = this.createOAuth2Client();
    return auth.generateAuthUrl({
      access_type: 'offline',
      scope: SCOPES,
      state,
      prompt: 'consent',
    });
  }

  async exchangeCode(code: string): Promise<GoogleTokens> {
    const auth = this.createOAuth2Client();
    const { tokens } = await auth.getToken(code);
    return {
      accessToken: tokens.access_token ?? '',
      refreshToken: tokens.refresh_token ?? null,
      expiresAt: tokens.expiry_date ? new Date(tokens.expiry_date) : null,
    };
  }

  async refreshAccessToken(refreshToken: string): Promise<GoogleTokens> {
    const auth = this.createOAuth2Client();
    auth.setCredentials({ refresh_token: refreshToken });
    const { credentials } = await auth.refreshAccessToken();
    return {
      accessToken: credentials.access_token ?? '',
      refreshToken: credentials.refresh_token ?? null,
      expiresAt: credentials.expiry_date ? new Date(credentials.expiry_date) : null,
    };
  }

  async getPrimaryCalendarId(accessToken: string): Promise<string> {
    const auth = this.createOAuth2Client();
    auth.setCredentials({ access_token: accessToken });
    const cal = google.calendar({ version: 'v3', auth });
    const result = await cal.calendars.get({ calendarId: 'primary' });
    return result.data.id ?? 'primary';
  }

  async listEvents(
    accessToken: string,
    calendarId: string,
    from: Date,
    to: Date,
  ): Promise<GoogleCalendarEvent[]> {
    const auth = this.createOAuth2Client();
    auth.setCredentials({ access_token: accessToken });
    const cal = google.calendar({ version: 'v3', auth });

    const response = await cal.events.list({
      calendarId,
      timeMin: from.toISOString(),
      timeMax: to.toISOString(),
      singleEvents: true,
      orderBy: 'startTime',
      maxResults: 500,
    });

    const items = response.data.items ?? [];
    return items
      .filter((e) => e.status !== 'cancelled')
      .map((e) => {
        const isAllDay = Boolean(e.start?.date && !e.start.dateTime);
        const startsAt = new Date(e.start?.dateTime ?? e.start?.date ?? '');
        const endsAt = new Date(e.end?.dateTime ?? e.end?.date ?? '');
        const isBusy = e.transparency !== 'transparent';

        return {
          externalEventId: e.id ?? '',
          summary: null, // Do not log event descriptions per security policy
          startsAt,
          endsAt,
          isAllDay,
          isBusy,
        };
      })
      .filter((e) => !isNaN(e.startsAt.getTime()) && !isNaN(e.endsAt.getTime()));
  }
}
