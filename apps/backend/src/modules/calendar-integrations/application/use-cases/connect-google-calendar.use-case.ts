import { Inject, Injectable } from '@nestjs/common';
import { IGoogleCalendarPort, GOOGLE_CALENDAR_PORT } from '../ports/google-calendar.port';
import { IOAuthStatePort, OAUTH_STATE_PORT } from '../ports/oauth-state.port';

export interface ConnectGoogleCalendarCommand {
  userId: string;
}

export interface ConnectGoogleCalendarResult {
  authorizationUrl: string;
}

@Injectable()
export class ConnectGoogleCalendarUseCase {
  constructor(
    @Inject(GOOGLE_CALENDAR_PORT)
    private readonly googleCalendarPort: IGoogleCalendarPort,
    @Inject(OAUTH_STATE_PORT)
    private readonly oauthStatePort: IOAuthStatePort,
  ) {}

  async execute(command: ConnectGoogleCalendarCommand): Promise<ConnectGoogleCalendarResult> {
    const state = await this.oauthStatePort.generate(command.userId);
    const authorizationUrl = this.googleCalendarPort.getAuthorizationUrl(state);
    return { authorizationUrl };
  }
}
