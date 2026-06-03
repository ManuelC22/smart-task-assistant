import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { IUserRepository, UserProfileData } from '../../../domain/repositories/user.repository.interface';
import { User } from '../../../domain/entities/user.entity';
import { UserOrmEntity } from '../user.orm-entity';
import { UserProfileOrmEntity } from '../../../../users/infrastructure/persistence/user-profile.orm-entity';
import { UserMapper } from '../../mappers/user.mapper';

@Injectable()
export class TypeOrmUserRepository implements IUserRepository {
  constructor(
    @InjectRepository(UserOrmEntity)
    private readonly repo: Repository<UserOrmEntity>,
  ) {}

  async findById(id: string): Promise<User | null> {
    const orm = await this.repo.findOne({ where: { id } });
    return orm ? UserMapper.toDomain(orm) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const orm = await this.repo.findOne({ where: { email } });
    return orm ? UserMapper.toDomain(orm) : null;
  }

  async findByPasswordResetToken(tokenHash: string): Promise<User | null> {
    const orm = await this.repo.findOne({ where: { passwordResetTokenHash: tokenHash } });
    return orm ? UserMapper.toDomain(orm) : null;
  }

  async save(user: User, profileData?: UserProfileData): Promise<void> {
    const entity = Object.assign(new UserOrmEntity(), {
      id: user.id,
      email: user.email,
      passwordHash: user.passwordHash,
      isActive: user.isActive,
      emailVerified: user.emailVerified,
      passwordResetTokenHash: user.passwordResetTokenHash,
      passwordResetTokenExpiresAt: user.passwordResetTokenExpiresAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      deletedAt: user.deletedAt,
    });

    const profile = Object.assign(new UserProfileOrmEntity(), {
      id: uuidv4(),
      userId: user.id,
      fullName: profileData?.fullName ?? null,
      timezone: null,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    });
    entity.profile = profile;

    await this.repo.save(entity);
  }

  async update(user: User): Promise<void> {
    await this.repo.update({ id: user.id }, {
      email: user.email,
      passwordHash: user.passwordHash,
      isActive: user.isActive,
      emailVerified: user.emailVerified,
      passwordResetTokenHash: user.passwordResetTokenHash,
      passwordResetTokenExpiresAt: user.passwordResetTokenExpiresAt,
      updatedAt: user.updatedAt,
      deletedAt: user.deletedAt,
    });
  }
}
