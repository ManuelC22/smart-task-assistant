import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { WorkScheduleProfileOrmEntity } from './work-schedule-profile.orm-entity';

@Entity('availability_windows')
@Index(['workScheduleProfileId', 'dayOfWeek'])
export class AvailabilityWindowOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid', name: 'work_schedule_profile_id' })
  workScheduleProfileId!: string;

  @Column({ type: 'smallint', name: 'day_of_week' })
  dayOfWeek!: number;

  @Column({ type: 'time', name: 'start_time' })
  startTime!: string;

  @Column({ type: 'time', name: 'end_time' })
  endTime!: string;

  @Column({ type: 'boolean', default: true, name: 'is_available' })
  isAvailable!: boolean;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  updatedAt!: Date;

  @ManyToOne(() => WorkScheduleProfileOrmEntity, (wsp) => wsp.availabilityWindows, { onDelete: 'CASCADE' })
  workScheduleProfile!: WorkScheduleProfileOrmEntity;
}
