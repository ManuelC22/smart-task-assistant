import { Inject, Injectable, BadRequestException, Logger } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { IGoogleCalendarPort, GOOGLE_CALENDAR_PORT } from '../ports/google-calendar.port';
import { IOAuthStatePort, OAUTH_STATE_PORT } from '../ports/oauth-state.port';
import { ITokenEncryptionPort, TOKEN_ENCRYPTION_PORT } from '../ports/token-encryption.port';
import { ICalendarTokenStorePort, CALENDAR_TOKEN_STORE_PORT } from '../ports/calendar-token-store.port';
import { ICalendarIntegrationRepository, CALENDAR_INTEGRATION_REPOSITORY } from '../../domain/repositories/calendar-integration.repository.interface';
import { CalendarIntegration } from '../../domain/entities/calendar-integration.entity';
import { CalendarProvider } from '../../domain/enums/calendar.enums';
import { IAuditLogger, AUDIT_LOGGER } from '../../../identity/application/ports/audit-logger.port';

export interface HandleGoogleCallbackCommand {
  code: string;
  state: string;
}

export interface HandleGoogleCallbackResult {
  integrationId: string;
  calendarId: string | null;
}

@Injectable()
export class HandleGoogleCallbackUseCase {
  private readonly logger = new Logger(HandleGoogleCallbackUseCase.name);

  constructor(
    @Inject(GOOGLE_CALENDAR_PORT)
    private readonly googleCalendarPort: IGoogleCalendarPort,
    @Inject(OAUTH_STATE_PORT)
    private readonly oauthStatePort: IOAuthStatePort,
    @Inject(TOKEN_ENCRYPTION_PORT)
    private readonly tokenEncryptionPort: ITokenEncryptionPort,
    @Inject(CALENDAR_TOKEN_STORE_PORT)
    private readonly tokenStorePort: ICalendarTokenStorePort,
    @Inject(CALENDAR_INTEGRATION_REPOSITORY)
    private readonly integrationRepo: ICalendarIntegrationRepository,
    @Inject(AUDIT_LOGGER)
    private readonly audit: IAuditLogger,
  ) {}

  async execute(command: HandleGoogleCallbackCommand): Promise<HandleGoogleCallbackResult> {
    const userId = await this.oauthStatePort.consume(command.state);
    if (!userId) {
      throw new BadRequestException('Invalid or expired OAuth state');
    }

    const tokens = await this.googleCalendarPort.exchangeCode(command.code);
    const calendarId = await this.googleCalendarPort.getPrimaryCalendarId(tokens.accessToken);

    const now = new Date();
    const existing = await this.integrationRepo.findByUserId(userId, CalendarProvider.GOOGLE);

    const integration = CalendarIntegration.create({
      id: existing?.id ?? uuidv4(),
      userId,
      provider: CalendarProvider.GOOGLE,
      calendarId,
      isActive: true,
      lastSyncedAt: null,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    });

    const saved = await this.integrationRepo.save(integration);

    await this.tokenStorePort.saveTokens(userId, CalendarProvider.GOOGLE, {
      accessTokenEncrypted: this.tokenEncryptionPort.encrypt(tokens.accessToken),
      refreshTokenEncrypted: tokens.refreshToken
        ? this.tokenEncryptionPort.encrypt(tokens.refreshToken)
        : null,
      tokenExpiresAt: tokens.expiresAt,
    });

    this.logger.log({ userId, integrationId: saved.id }, 'Google Calendar connected');

    await this.audit.log({
      event: 'calendar.google.connected',
      userId,
      metadata: { integrationId: saved.id },
    });

    return { integrationId: saved.id, calendarId };
  }
}
