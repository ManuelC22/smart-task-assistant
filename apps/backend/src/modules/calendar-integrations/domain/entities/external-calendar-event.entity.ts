export interface ExternalCalendarEventProps {
  id: string;
  integrationId: string;
  externalEventId: string;
  summary: string | null;
  startsAt: Date;
  endsAt: Date;
  isAllDay: boolean;
  isBusy: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class ExternalCalendarEvent {
  readonly id: string;
  readonly integrationId: string;
  readonly externalEventId: string;
  readonly summary: string | null;
  readonly startsAt: Date;
  readonly endsAt: Date;
  readonly isAllDay: boolean;
  readonly isBusy: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;

  private constructor(props: ExternalCalendarEventProps) {
    this.id = props.id;
    this.integrationId = props.integrationId;
    this.externalEventId = props.externalEventId;
    this.summary = props.summary;
    this.startsAt = props.startsAt;
    this.endsAt = props.endsAt;
    this.isAllDay = props.isAllDay;
    this.isBusy = props.isBusy;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }

  static create(props: ExternalCalendarEventProps): ExternalCalendarEvent {
    return new ExternalCalendarEvent(props);
  }
}
