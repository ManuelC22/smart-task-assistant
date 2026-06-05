import { DisconnectGoogleCalendarUseCase } from './disconnect-google-calendar.use-case';
import { ICalendarIntegrationRepository } from '../../domain/repositories/calendar-integration.repository.interface';
import { CalendarIntegration } from '../../domain/entities/calendar-integration.entity';
import { CalendarProvider } from '../../domain/enums/calendar.enums';
import { NotFoundException } from '@nestjs/common';
import { IAuditLogger } from '../../../identity/application/ports/audit-logger.port';

describe('DisconnectGoogleCalendarUseCase', () => {
  let useCase: DisconnectGoogleCalendarUseCase;
  let repo: jest.Mocked<ICalendarIntegrationRepository>;
  let audit: jest.Mocked<IAuditLogger>;

  const mockIntegration = CalendarIntegration.create({
    id: 'int-1',
    userId: 'user-1',
    provider: CalendarProvider.GOOGLE,
    calendarId: 'primary',
    isActive: true,
    lastSyncedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  beforeEach(() => {
    repo = {
      findById: jest.fn(),
      findByUserId: jest.fn(),
      findActiveByUserId: jest.fn(),
      save: jest.fn(),
      deactivate: jest.fn(),
      deleteTokens: jest.fn(),
    };
    audit = { log: jest.fn() };
    useCase = new DisconnectGoogleCalendarUseCase(repo, audit);
  });

  it('disconnects and deletes tokens', async (): Promise<void> => {
    repo.findByUserId.mockResolvedValue(mockIntegration);
    await useCase.execute({ userId: 'user-1' });
    expect(repo.deleteTokens).toHaveBeenCalledWith('int-1');
    expect(repo.deactivate).toHaveBeenCalledWith('int-1');
  });

  it('throws NotFoundException when integration does not exist', async (): Promise<void> => {
    repo.findByUserId.mockResolvedValue(null);
    await expect(useCase.execute({ userId: 'user-1' })).rejects.toThrow(NotFoundException);
  });
});
