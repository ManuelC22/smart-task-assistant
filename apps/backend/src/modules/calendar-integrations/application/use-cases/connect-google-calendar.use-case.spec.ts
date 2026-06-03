import { ConnectGoogleCalendarUseCase } from './connect-google-calendar.use-case';
import { IGoogleCalendarPort } from '../ports/google-calendar.port';
import { IOAuthStatePort } from '../ports/oauth-state.port';

describe('ConnectGoogleCalendarUseCase', () => {
  let useCase: ConnectGoogleCalendarUseCase;
  let googlePort: jest.Mocked<IGoogleCalendarPort>;
  let statePort: jest.Mocked<IOAuthStatePort>;

  beforeEach(() => {
    googlePort = {
      getAuthorizationUrl: jest.fn().mockReturnValue('https://accounts.google.com/auth?state=test'),
      exchangeCode: jest.fn(),
      refreshAccessToken: jest.fn(),
      listEvents: jest.fn(),
      getPrimaryCalendarId: jest.fn(),
    };
    statePort = {
      generate: jest.fn().mockResolvedValue('generated-state-token'),
      verify: jest.fn(),
      consume: jest.fn(),
    };

    useCase = new ConnectGoogleCalendarUseCase(googlePort, statePort);
  });

  it('generates a state and returns authorization URL', async (): Promise<void> => {
    const result = await useCase.execute({ userId: 'user-1' });
    expect(statePort.generate).toHaveBeenCalledWith('user-1');
    expect(result.authorizationUrl).toContain('https://accounts.google.com');
  });
});
