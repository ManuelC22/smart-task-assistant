import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { TaskScheduleBlockOrmEntity } from './task-schedule-block.orm-entity';
import { TaskCategory, TaskPriority, TaskStatus, FlexibilityLevel } from '../../domain/enums/task.enums';

@Entity('tasks')
@Index(['userId', 'status'])
@Index(['userId', 'dueDate'])
export class TaskOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'uuid', name: 'user_id' })
  userId!: string;

  @Column({ type: 'varchar', length: 255 })
  title!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'varchar', length: 50 })
  category!: TaskCategory;

  @Column({ type: 'varchar', length: 50 })
  priority!: TaskPriority;

  @Column({ type: 'varchar', length: 50, default: TaskStatus.PENDING })
  status!: TaskStatus;

  @Column({ type: 'integer', name: 'estimated_duration_minutes' })
  estimatedDurationMinutes!: number;

  @Column({ type: 'timestamptz', nullable: true, name: 'due_date' })
  dueDate!: Date | null;

  @Column({ type: 'timestamptz', nullable: true, name: 'scheduled_at' })
  scheduledAt!: Date | null;

  @Column({ type: 'varchar', length: 50, default: FlexibilityLevel.FLEXIBLE, name: 'flexibility_level' })
  flexibilityLevel!: FlexibilityLevel;

  @Column({ type: 'boolean', default: false, name: 'is_recurring' })
  isRecurring!: boolean;

  @Column({ type: 'jsonb', nullable: true, name: 'recurrence_rule' })
  recurrenceRule!: object | null;

  @Column({ type: 'timestamptz', nullable: true, name: 'completed_at' })
  completedAt!: Date | null;

  @Column({ type: 'integer', default: 0, name: 'postpone_count' })
  postponeCount!: number;

  @Column({ type: 'text', nullable: true, name: 'postpone_reason' })
  postponeReason!: string | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  updatedAt!: Date;

  @DeleteDateColumn({ type: 'timestamptz', nullable: true, name: 'deleted_at' })
  deletedAt!: Date | null;

  @OneToMany(() => TaskScheduleBlockOrmEntity, (block) => block.task, { cascade: ['insert'] })
  scheduleBlocks!: TaskScheduleBlockOrmEntity[];
}
