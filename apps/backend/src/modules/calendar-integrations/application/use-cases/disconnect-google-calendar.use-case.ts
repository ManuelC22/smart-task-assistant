import { Inject, Injectable, NotFoundException, Logger } from '@nestjs/common';
import { ICalendarIntegrationRepository, CALENDAR_INTEGRATION_REPOSITORY } from '../../domain/repositories/calendar-integration.repository.interface';
import { CalendarProvider } from '../../domain/enums/calendar.enums';

export interface DisconnectGoogleCalendarCommand {
  userId: string;
}

@Injectable()
export class DisconnectGoogleCalendarUseCase {
  private readonly logger = new Logger(DisconnectGoogleCalendarUseCase.name);

  constructor(
    @Inject(CALENDAR_INTEGRATION_REPOSITORY)
    private readonly integrationRepo: ICalendarIntegrationRepository,
  ) {}

  async execute(command: DisconnectGoogleCalendarCommand): Promise<void> {
    const integration = await this.integrationRepo.findByUserId(command.userId, CalendarProvider.GOOGLE);
    if (!integration) {
      throw new NotFoundException('Google Calendar integration not found');
    }
    await this.integrationRepo.deleteTokens(integration.id);
    await this.integrationRepo.deactivate(integration.id);
    this.logger.log({ userId: command.userId }, 'Google Calendar disconnected');
  }
}
