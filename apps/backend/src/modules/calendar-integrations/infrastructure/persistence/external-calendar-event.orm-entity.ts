import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { CalendarIntegrationOrmEntity } from './calendar-integration.orm-entity';

@Entity('external_calendar_events')
@Index(['integrationId', 'startsAt'])
@Index(['integrationId', 'externalEventId'], { unique: true })
export class ExternalCalendarEventOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid', name: 'integration_id' })
  integrationId!: string;

  @Column({ type: 'varchar', length: 255, name: 'external_event_id' })
  externalEventId!: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  summary!: string | null;

  @Column({ type: 'timestamptz', name: 'starts_at' })
  startsAt!: Date;

  @Column({ type: 'timestamptz', name: 'ends_at' })
  endsAt!: Date;

  @Column({ type: 'boolean', default: false, name: 'is_all_day' })
  isAllDay!: boolean;

  @Column({ type: 'boolean', default: true, name: 'is_busy' })
  isBusy!: boolean;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  updatedAt!: Date;

  @ManyToOne(() => CalendarIntegrationOrmEntity, (ci) => ci.events, { onDelete: 'CASCADE' })
  integration!: CalendarIntegrationOrmEntity;
}
