import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { UserOrmEntity } from '../../../identity/infrastructure/persistence/user.orm-entity';

@Entity('audit_logs')
@Index(['event', 'createdAt'])
export class AuditLogOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ type: 'uuid', nullable: true, name: 'user_id' })
  userId!: string | null;

  @Column({ type: 'varchar', length: 100 })
  event!: string;

  @Column({ type: 'varchar', length: 45, nullable: true, name: 'ip_address' })
  ipAddress!: string | null;

  @Column({ type: 'text', nullable: true, name: 'user_agent' })
  userAgent!: string | null;

  @Column({ type: 'jsonb', nullable: true })
  metadata!: object | null;

  @Column({ type: 'varchar', length: 50, nullable: true, name: 'correlation_id' })
  correlationId!: string | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt!: Date;

  @ManyToOne(() => UserOrmEntity, (user) => user.auditLogs, { onDelete: 'SET NULL', nullable: true })
  user!: UserOrmEntity | null;
}
