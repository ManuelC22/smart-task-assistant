import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { RefreshTokenOrmEntity } from './refresh-token.orm-entity';
import { UserProfileOrmEntity } from '../../../users/infrastructure/persistence/user-profile.orm-entity';
import { AuditLogOrmEntity } from '../../../audit/infrastructure/persistence/audit-log.orm-entity';

@Entity('users')
export class UserOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 255 })
  email!: string;

  @Column({ type: 'varchar', length: 255, name: 'password_hash' })
  passwordHash!: string;

  @Column({ type: 'boolean', default: true, name: 'is_active' })
  isActive!: boolean;

  @Column({ type: 'boolean', default: false, name: 'email_verified' })
  emailVerified!: boolean;

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'password_reset_token_hash' })
  passwordResetTokenHash!: string | null;

  @Column({ type: 'timestamptz', nullable: true, name: 'password_reset_token_expires_at' })
  passwordResetTokenExpiresAt!: Date | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  updatedAt!: Date;

  @DeleteDateColumn({ type: 'timestamptz', nullable: true, name: 'deleted_at' })
  deletedAt!: Date | null;

  @OneToMany(() => RefreshTokenOrmEntity, (token) => token.user, { cascade: ['insert'] })
  refreshTokens!: RefreshTokenOrmEntity[];

  @OneToOne(() => UserProfileOrmEntity, (profile) => profile.user, { cascade: ['insert'] })
  profile!: UserProfileOrmEntity;

  @OneToMany(() => AuditLogOrmEntity, (log) => log.user)
  auditLogs!: AuditLogOrmEntity[];
}
