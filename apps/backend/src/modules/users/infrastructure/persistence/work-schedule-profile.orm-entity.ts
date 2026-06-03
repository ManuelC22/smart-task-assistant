import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserProfileOrmEntity } from './user-profile.orm-entity';
import { AvailabilityWindowOrmEntity } from './availability-window.orm-entity';

export type WorkScheduleType = 'standard_9_5' | 'flexible' | 'shift' | 'custom';

@Entity('work_schedule_profiles')
export class WorkScheduleProfileOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid', unique: true, name: 'user_profile_id' })
  userProfileId!: string;

  @Column({ type: 'varchar', length: 50, name: 'schedule_type' })
  scheduleType!: WorkScheduleType;

  @Column({ type: 'jsonb', nullable: true, name: 'work_days' })
  workDays!: number[] | null;

  @Column({ type: 'time', nullable: true, name: 'work_start_time' })
  workStartTime!: string | null;

  @Column({ type: 'time', nullable: true, name: 'work_end_time' })
  workEndTime!: string | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  updatedAt!: Date;

  @OneToOne(() => UserProfileOrmEntity, (up) => up.workScheduleProfile, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_profile_id' })
  userProfile!: UserProfileOrmEntity;

  @OneToMany(() => AvailabilityWindowOrmEntity, (aw) => aw.workScheduleProfile, { cascade: ['insert', 'update', 'remove'] })
  availabilityWindows!: AvailabilityWindowOrmEntity[];
}
