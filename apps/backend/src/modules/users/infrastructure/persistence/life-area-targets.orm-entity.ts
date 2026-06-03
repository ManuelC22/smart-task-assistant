import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserProfileOrmEntity } from './user-profile.orm-entity';

@Entity('life_area_targets')
export class LifeAreaTargetsOrmEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid', unique: true, name: 'user_profile_id' })
  userProfileId!: string;

  @Column({ type: 'smallint', default: 0 })
  work!: number;

  @Column({ type: 'smallint', default: 0 })
  health!: number;

  @Column({ type: 'smallint', default: 0 })
  family!: number;

  @Column({ type: 'smallint', default: 0 })
  social!: number;

  @Column({ type: 'smallint', default: 0 })
  learning!: number;

  @Column({ type: 'smallint', default: 0 })
  leisure!: number;

  @Column({ type: 'smallint', default: 0 })
  other!: number;

  @CreateDateColumn({ type: 'timestamptz', name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamptz', name: 'updated_at' })
  updatedAt!: Date;

  @OneToOne(() => UserProfileOrmEntity, (up) => up.lifeAreaTargets, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_profile_id' })
  userProfile!: UserProfileOrmEntity;
}
