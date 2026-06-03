import { CalendarProvider } from '../enums/calendar.enums';

export interface CalendarIntegrationProps {
  id: string;
  userId: string;
  provider: CalendarProvider;
  calendarId: string | null;
  isActive: boolean;
  lastSyncedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export class CalendarIntegration {
  readonly id: string;
  readonly userId: string;
  readonly provider: CalendarProvider;
  readonly calendarId: string | null;
  readonly isActive: boolean;
  readonly lastSyncedAt: Date | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;

  private constructor(props: CalendarIntegrationProps) {
    this.id = props.id;
    this.userId = props.userId;
    this.provider = props.provider;
    this.calendarId = props.calendarId;
    this.isActive = props.isActive;
    this.lastSyncedAt = props.lastSyncedAt;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }

  static create(props: CalendarIntegrationProps): CalendarIntegration {
    return new CalendarIntegration(props);
  }

  isOwnedBy(userId: string): boolean {
    return this.userId === userId;
  }
}
