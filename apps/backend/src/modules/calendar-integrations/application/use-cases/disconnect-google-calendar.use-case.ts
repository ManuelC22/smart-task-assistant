import { Inject, Injectable, NotFoundException, Logger } from '@nestjs/common';
import { ICalendarIntegrationRepository, CALENDAR_INTEGRATION_REPOSITORY } from '../../domain/repositories/calendar-integration.repository.interface';
import { CalendarProvider } from '../../domain/enums/calendar.enums';
import { IAuditLogger, AUDIT_LOGGER } from '../../../identity/application/ports/audit-logger.port';

export interface DisconnectGoogleCalendarCommand {
  userId: string;
}

@Injectable()
export class DisconnectGoogleCalendarUseCase {
  private readonly logger = new Logger(DisconnectGoogleCalendarUseCase.name);

  constructor(
    @Inject(CALENDAR_INTEGRATION_REPOSITORY)
    private readonly integrationRepo: ICalendarIntegrationRepository,
    @Inject(AUDIT_LOGGER)
    private readonly audit: IAuditLogger,
  ) {}

  async execute(command: DisconnectGoogleCalendarCommand): Promise<void> {
    const integration = await this.integrationRepo.findByUserId(command.userId, CalendarProvider.GOOGLE);
    if (!integration) {
      throw new NotFoundException('Google Calendar integration not found');
    }
    await this.integrationRepo.deleteTokens(integration.id);
    await this.integrationRepo.deactivate(integration.id);
    this.logger.log({ userId: command.userId }, 'Google Calendar disconnected');

    await this.audit.log({
      event: 'calendar.google.disconnected',
      userId: command.userId,
    });
  }
}
