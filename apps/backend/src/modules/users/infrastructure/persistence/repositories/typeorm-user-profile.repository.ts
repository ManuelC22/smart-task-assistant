import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IUserProfileRepository } from '../../../domain/repositories/user-profile.repository.interface';
import { UserProfile } from '../../../domain/entities/user-profile.entity';
import { UserProfileOrmEntity } from '../user-profile.orm-entity';
import { UserProfileMapper } from '../../mappers/user-profile.mapper';

@Injectable()
export class TypeOrmUserProfileRepository implements IUserProfileRepository {
  constructor(
    @InjectRepository(UserProfileOrmEntity)
    private readonly repo: Repository<UserProfileOrmEntity>,
  ) {}

  async findByUserId(userId: string): Promise<UserProfile | null> {
    const orm = await this.repo.findOne({ where: { userId } });
    return orm ? UserProfileMapper.toDomain(orm) : null;
  }

  async save(profile: UserProfile): Promise<void> {
    const entity = Object.assign(new UserProfileOrmEntity(), {
      id: profile.id,
      userId: profile.userId,
      fullName: profile.fullName,
      timezone: profile.timezone,
      createdAt: profile.createdAt,
      updatedAt: profile.updatedAt,
    });
    await this.repo.save(entity);
  }

  async update(profile: UserProfile): Promise<void> {
    await this.repo.update({ id: profile.id }, {
      fullName: profile.fullName,
      timezone: profile.timezone,
      updatedAt: profile.updatedAt,
    });
  }
}
