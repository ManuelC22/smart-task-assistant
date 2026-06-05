import { Inject, Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MetricsService } from '../../../../shared/observability/metrics.service';
import { Repository } from 'typeorm';
import { IGoogleCalendarPort, GOOGLE_CALENDAR_PORT } from '../ports/google-calendar.port';
import { ITokenEncryptionPort, TOKEN_ENCRYPTION_PORT } from '../ports/token-encryption.port';
import { ICalendarTokenStorePort, CALENDAR_TOKEN_STORE_PORT } from '../ports/calendar-token-store.port';
import { ICalendarIntegrationRepository, CALENDAR_INTEGRATION_REPOSITORY } from '../../domain/repositories/calendar-integration.repository.interface';
import { ExternalCalendarEventOrmEntity } from '../../infrastructure/persistence/external-calendar-event.orm-entity';
import { CalendarIntegration } from '../../domain/entities/calendar-integration.entity';
import { CalendarProvider } from '../../domain/enums/calendar.enums';

export interface SyncGoogleCalendarCommand {
  userId: string;
}

export interface SyncGoogleCalendarResult {
  syncedEventsCount: number;
  lastSyncedAt: Date;
}

@Injectable()
export class SyncGoogleCalendarUseCase {
  private readonly logger = new Logger(SyncGoogleCalendarUseCase.name);

  constructor(
    @Inject(GOOGLE_CALENDAR_PORT)
    private readonly googleCalendarPort: IGoogleCalendarPort,
    @Inject(TOKEN_ENCRYPTION_PORT)
    private readonly tokenEncryptionPort: ITokenEncryptionPort,
    @Inject(CALENDAR_TOKEN_STORE_PORT)
    private readonly tokenStorePort: ICalendarTokenStorePort,
    @Inject(CALENDAR_INTEGRATION_REPOSITORY)
    private readonly integrationRepo: ICalendarIntegrationRepository,
    @InjectRepository(ExternalCalendarEventOrmEntity)
    private readonly eventRepo: Repository<ExternalCalendarEventOrmEntity>,
    private readonly metrics: MetricsService,
  ) {}

  async execute(command: SyncGoogleCalendarCommand): Promise<SyncGoogleCalendarResult> {
    const integration = await this.integrationRepo.findByUserId(command.userId, CalendarProvider.GOOGLE);
    if (!integration) {
      throw new NotFoundException('Google Calendar integration not found');
    }

    const accessToken = await this.resolveAccessToken(command.userId, integration);

    const from = new Date();
    const to = new Date(from.getTime() + 30 * 24 * 60 * 60 * 1000);
    const calendarId = integration.calendarId ?? 'primary';

    const events = await this.googleCalendarPort.listEvents(accessToken, calendarId, from, to);
    this.logger.log({ userId: command.userId, count: events.length }, 'Synced calendar events');

    const now = new Date();
    for (const event of events) {
      await this.eventRepo.upsert(
        {
          integrationId: integration.id,
          externalEventId: event.externalEventId,
          summary: event.summary,
          startsAt: event.startsAt,
          endsAt: event.endsAt,
          isAllDay: event.isAllDay,
          isBusy: event.isBusy,
          updatedAt: now,
        },
        { conflictPaths: ['integrationId', 'externalEventId'], skipUpdateIfNoValuesChanged: true },
      );
    }

    const updated = CalendarIntegration.create({
      ...integration,
      isActive: true,
      lastSyncedAt: now,
      updatedAt: now,
    });
    await this.integrationRepo.save(updated);

    this.metrics.increment('calendar_sync_success_total');
    return { syncedEventsCount: events.length, lastSyncedAt: now };
  }

  private async resolveAccessToken(userId: string, _integration: CalendarIntegration): Promise<string> {
    const stored = await this.tokenStorePort.getTokens(userId, CalendarProvider.GOOGLE);
    if (!stored) throw new NotFoundException('Calendar tokens not found');

    const expiresAt = stored.tokenExpiresAt;
    const isExpired = !expiresAt || expiresAt.getTime() < Date.now() + 60_000;

    if (!isExpired) {
      return this.tokenEncryptionPort.decrypt(stored.accessTokenEncrypted);
    }

    if (!stored.refreshTokenEncrypted) {
      throw new Error('Access token expired and no refresh token available');
    }

    const refreshToken = this.tokenEncryptionPort.decrypt(stored.refreshTokenEncrypted);
    const newTokens = await this.googleCalendarPort.refreshAccessToken(refreshToken);

    await this.tokenStorePort.saveTokens(userId, CalendarProvider.GOOGLE, {
      accessTokenEncrypted: this.tokenEncryptionPort.encrypt(newTokens.accessToken),
      refreshTokenEncrypted: newTokens.refreshToken
        ? this.tokenEncryptionPort.encrypt(newTokens.refreshToken)
        : stored.refreshTokenEncrypted,
      tokenExpiresAt: newTokens.expiresAt,
    });

    return newTokens.accessToken;
  }
}
