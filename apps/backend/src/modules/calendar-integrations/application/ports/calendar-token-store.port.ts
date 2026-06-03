import { CalendarProvider } from '../../domain/enums/calendar.enums';

export interface EncryptedTokens {
  accessTokenEncrypted: string;
  refreshTokenEncrypted: string | null;
  tokenExpiresAt: Date | null;
}

export interface ICalendarTokenStorePort {
  getTokens(userId: string, provider: CalendarProvider): Promise<EncryptedTokens | null>;
  saveTokens(userId: string, provider: CalendarProvider, tokens: EncryptedTokens): Promise<void>;
}

export const CALENDAR_TOKEN_STORE_PORT = Symbol('ICalendarTokenStorePort');
