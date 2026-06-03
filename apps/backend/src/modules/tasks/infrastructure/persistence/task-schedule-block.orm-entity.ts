import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { TaskOrmEntity } from './task.orm-entity';

@Entity('task_schedule_blocks')
@Index(['taskId', 'startsAt'])
export class TaskScheduleBlockOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid', name: 'task_id' })
  taskId!: string;

  @Column({ type: 'timestamptz', name: 'starts_at' })
  startsAt!: Date;

  @Column({ type: 'timestamptz', name: 'ends_at' })
  endsAt!: Date;

  @Column({ type: 'boolean', default: false, name: 'is_confirmed' })
  isConfirmed!: boolean;

  @Column({ type: 'varchar', length: 50, name: 'planning_run_id', nullable: true })
  planningRunId!: string | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt!: Date;

  @ManyToOne(() => TaskOrmEntity, (task) => task.scheduleBlocks, { onDelete: 'CASCADE' })
  task!: TaskOrmEntity;
}
