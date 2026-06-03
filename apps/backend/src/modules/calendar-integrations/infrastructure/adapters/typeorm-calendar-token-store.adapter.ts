import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ICalendarTokenStorePort, EncryptedTokens } from '../../application/ports/calendar-token-store.port';
import { CalendarProvider } from '../../domain/enums/calendar.enums';
import { CalendarIntegrationOrmEntity } from '../persistence/calendar-integration.orm-entity';

@Injectable()
export class TypeOrmCalendarTokenStoreAdapter implements ICalendarTokenStorePort {
  constructor(
    @InjectRepository(CalendarIntegrationOrmEntity)
    private readonly repo: Repository<CalendarIntegrationOrmEntity>,
  ) {}

  async getTokens(userId: string, provider: CalendarProvider): Promise<EncryptedTokens | null> {
    const orm = await this.repo.findOne({ where: { userId, provider, isActive: true } });
    if (!orm?.accessTokenEncrypted) return null;
    return {
      accessTokenEncrypted: orm.accessTokenEncrypted,
      refreshTokenEncrypted: orm.refreshTokenEncrypted,
      tokenExpiresAt: orm.tokenExpiresAt,
    };
  }

  async saveTokens(userId: string, provider: CalendarProvider, tokens: EncryptedTokens): Promise<void> {
    await this.repo.update(
      { userId, provider },
      {
        accessTokenEncrypted: tokens.accessTokenEncrypted,
        refreshTokenEncrypted: tokens.refreshTokenEncrypted,
        tokenExpiresAt: tokens.tokenExpiresAt,
      },
    );
  }
}
