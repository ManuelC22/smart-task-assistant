import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { IBusyBlockPort } from '../../application/ports/busy-block.port';
import { TimeSlot } from '../../domain/value-objects/time-slot.vo';
import { ExternalCalendarEventOrmEntity } from '../../../calendar-integrations/infrastructure/persistence/external-calendar-event.orm-entity';
import { CalendarIntegrationOrmEntity } from '../../../calendar-integrations/infrastructure/persistence/calendar-integration.orm-entity';

@Injectable()
export class CalendarBusyBlockAdapter implements IBusyBlockPort {
  constructor(
    @InjectRepository(CalendarIntegrationOrmEntity)
    private readonly integrationRepo: Repository<CalendarIntegrationOrmEntity>,
    @InjectRepository(ExternalCalendarEventOrmEntity)
    private readonly eventRepo: Repository<ExternalCalendarEventOrmEntity>,
  ) {}

  async getBusyBlocks(userId: string, from: Date, to: Date): Promise<TimeSlot[]> {
    const integrations = await this.integrationRepo.find({
      where: { userId, isActive: true },
      select: ['id'],
    });

    if (integrations.length === 0) return [];

    const integrationIds = integrations.map((i) => i.id);
    const events: ExternalCalendarEventOrmEntity[] = [];

    for (const integrationId of integrationIds) {
      const eventsForIntegration = await this.eventRepo.find({
        where: {
          integrationId,
          isBusy: true,
          startsAt: Between(from, to),
        },
      });
      events.push(...eventsForIntegration);
    }

    return events
      .filter((e) => e.endsAt > e.startsAt)
      .map((e) => TimeSlot.create(e.startsAt, e.endsAt));
  }
}
