import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserOrmEntity } from '../../../identity/infrastructure/persistence/user.orm-entity';
import { WorkScheduleProfileOrmEntity } from './work-schedule-profile.orm-entity';
import { LifeAreaTargetsOrmEntity } from './life-area-targets.orm-entity';

@Entity('user_profiles')
export class UserProfileOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid', unique: true, name: 'user_id' })
  userId!: string;

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'full_name' })
  fullName!: string | null;

  @Column({ type: 'varchar', length: 50, nullable: true, default: 'UTC' })
  timezone!: string | null;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  updatedAt!: Date;

  @OneToOne(() => UserOrmEntity, (user) => user.profile, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: UserOrmEntity;

  @OneToOne(() => WorkScheduleProfileOrmEntity, (wsp) => wsp.userProfile, { cascade: ['insert', 'update'] })
  workScheduleProfile!: WorkScheduleProfileOrmEntity | null;

  @OneToOne(() => LifeAreaTargetsOrmEntity, (lat) => lat.userProfile, { cascade: ['insert', 'update'] })
  lifeAreaTargets!: LifeAreaTargetsOrmEntity | null;
}
