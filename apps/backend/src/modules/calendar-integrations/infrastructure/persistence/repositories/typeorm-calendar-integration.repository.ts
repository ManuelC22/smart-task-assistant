import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ICalendarIntegrationRepository } from '../../../domain/repositories/calendar-integration.repository.interface';
import { CalendarIntegration } from '../../../domain/entities/calendar-integration.entity';
import { CalendarProvider } from '../../../domain/enums/calendar.enums';
import { CalendarIntegrationOrmEntity } from '../calendar-integration.orm-entity';

@Injectable()
export class TypeOrmCalendarIntegrationRepository implements ICalendarIntegrationRepository {
  constructor(
    @InjectRepository(CalendarIntegrationOrmEntity)
    private readonly repo: Repository<CalendarIntegrationOrmEntity>,
  ) {}

  async findById(id: string): Promise<CalendarIntegration | null> {
    const orm = await this.repo.findOne({ where: { id } });
    return orm ? this.toDomain(orm) : null;
  }

  async findByUserId(userId: string, provider: CalendarProvider): Promise<CalendarIntegration | null> {
    const orm = await this.repo.findOne({ where: { userId, provider, isActive: true } });
    return orm ? this.toDomain(orm) : null;
  }

  async findActiveByUserId(userId: string): Promise<CalendarIntegration[]> {
    const orms = await this.repo.find({ where: { userId, isActive: true } });
    return orms.map((o) => this.toDomain(o));
  }

  async save(integration: CalendarIntegration): Promise<CalendarIntegration> {
    const existing = await this.repo.findOne({ where: { id: integration.id } });
    let saved: CalendarIntegrationOrmEntity;

    if (existing) {
      saved = await this.repo.save({ ...existing, ...this.toPartialOrm(integration) });
    } else {
      saved = await this.repo.save(this.toPartialOrm(integration) as CalendarIntegrationOrmEntity);
    }
    return this.toDomain(saved);
  }

  async deactivate(id: string): Promise<void> {
    await this.repo.update(id, { isActive: false });
  }

  async deleteTokens(id: string): Promise<void> {
    await this.repo.update(id, {
      accessTokenEncrypted: '',
      refreshTokenEncrypted: null,
      tokenExpiresAt: null,
    });
  }

  private toDomain(orm: CalendarIntegrationOrmEntity): CalendarIntegration {
    return CalendarIntegration.create({
      id: orm.id,
      userId: orm.userId,
      provider: orm.provider as CalendarProvider,
      calendarId: orm.calendarId,
      isActive: orm.isActive,
      lastSyncedAt: orm.lastSyncedAt,
      createdAt: orm.createdAt,
      updatedAt: orm.updatedAt,
    });
  }

  private toPartialOrm(domain: CalendarIntegration): Partial<CalendarIntegrationOrmEntity> {
    return {
      id: domain.id,
      userId: domain.userId,
      provider: domain.provider,
      calendarId: domain.calendarId,
      isActive: domain.isActive,
      lastSyncedAt: domain.lastSyncedAt,
    };
  }
}
