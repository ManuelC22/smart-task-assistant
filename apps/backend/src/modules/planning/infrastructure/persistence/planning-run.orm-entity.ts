import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { PlanningRunStatus } from '../../domain/enums/planning.enums';
import { ScheduledTaskSlot } from '../../domain/entities/planning-run.entity';

@Entity('planning_runs')
@Index(['userId', 'createdAt'])
export class PlanningRunOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'uuid', name: 'user_id' })
  userId!: string;

  @Column({ type: 'varchar', length: 50, name: 'rule_version' })
  ruleVersion!: string;

  @Column({ type: 'varchar', length: 50, default: PlanningRunStatus.PENDING })
  status!: PlanningRunStatus;

  @Column({ type: 'jsonb', nullable: true, name: 'scheduled_slots' })
  scheduledSlots!: ScheduledTaskSlot[] | null;

  @Column({ type: 'jsonb', nullable: true, name: 'life_area_deviations' })
  lifeAreaDeviations!: Record<string, number> | null;

  @Column({ type: 'integer', default: 0, name: 'conflict_count' })
  conflictCount!: number;

  @Column({ type: 'text', nullable: true, name: 'failure_reason' })
  failureReason!: string | null;

  @Column({ type: 'timestamptz', nullable: true, name: 'completed_at' })
  completedAt!: Date | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  updatedAt!: Date;
}
