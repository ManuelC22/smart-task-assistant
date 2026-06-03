import { CalendarIntegration } from '../entities/calendar-integration.entity';
import { CalendarProvider } from '../enums/calendar.enums';

export interface ICalendarIntegrationRepository {
  findById(id: string): Promise<CalendarIntegration | null>;
  findByUserId(userId: string, provider: CalendarProvider): Promise<CalendarIntegration | null>;
  findActiveByUserId(userId: string): Promise<CalendarIntegration[]>;
  save(integration: CalendarIntegration): Promise<CalendarIntegration>;
  deactivate(id: string): Promise<void>;
  deleteTokens(id: string): Promise<void>;
}

export const CALENDAR_INTEGRATION_REPOSITORY = Symbol('ICalendarIntegrationRepository');
