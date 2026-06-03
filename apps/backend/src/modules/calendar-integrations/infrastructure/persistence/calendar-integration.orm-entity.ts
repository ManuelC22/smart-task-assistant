import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ExternalCalendarEventOrmEntity } from './external-calendar-event.orm-entity';

export type CalendarProvider = 'google';

@Entity('calendar_integrations')
@Index(['userId', 'provider'], { unique: true })
export class CalendarIntegrationOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'uuid', name: 'user_id' })
  userId!: string;

  @Column({ type: 'varchar', length: 50 })
  provider!: CalendarProvider;

  @Column({ type: 'text', name: 'access_token_encrypted' })
  accessTokenEncrypted!: string;

  @Column({ type: 'text', nullable: true, name: 'refresh_token_encrypted' })
  refreshTokenEncrypted!: string | null;

  @Column({ type: 'timestamptz', nullable: true, name: 'token_expires_at' })
  tokenExpiresAt!: Date | null;

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'calendar_id' })
  calendarId!: string | null;

  @Column({ type: 'boolean', default: true, name: 'is_active' })
  isActive!: boolean;

  @Column({ type: 'timestamptz', nullable: true, name: 'last_synced_at' })
  lastSyncedAt!: Date | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  updatedAt!: Date;

  @OneToMany(() => ExternalCalendarEventOrmEntity, (ev) => ev.integration, { cascade: ['insert', 'update'] })
  events!: ExternalCalendarEventOrmEntity[];
}
