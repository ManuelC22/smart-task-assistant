import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { LifeAreaTargets, LifeAreaTargetsProps } from '../../domain/value-objects/life-area-targets.vo';
import { IUserProfileRepository, USER_PROFILE_REPOSITORY } from '../../domain/repositories/user-profile.repository.interface';
import { LifeAreaTargetsOrmEntity } from '../../infrastructure/persistence/life-area-targets.orm-entity';

export interface UpdateLifeAreaTargetsInput extends LifeAreaTargetsProps {
  userId: string;
}

@Injectable()
export class UpdateLifeAreaTargetsUseCase {
  constructor(
    @Inject(USER_PROFILE_REPOSITORY)
    private readonly profileRepo: IUserProfileRepository,
    @InjectRepository(LifeAreaTargetsOrmEntity)
    private readonly latRepo: Repository<LifeAreaTargetsOrmEntity>,
  ) {}

  async execute(input: UpdateLifeAreaTargetsInput): Promise<LifeAreaTargets> {
    const profile = await this.profileRepo.findByUserId(input.userId);
    if (!profile) {
      throw new NotFoundException('Profile not found');
    }

    // Validate invariant in value object (will throw BadRequestException if invalid)
    const targets = LifeAreaTargets.create({
      work: input.work,
      health: input.health,
      family: input.family,
      social: input.social,
      learning: input.learning,
      leisure: input.leisure,
      other: input.other,
    });

    const existing = await this.latRepo.findOne({ where: { userProfileId: profile.id } });

    if (existing) {
      await this.latRepo.update({ id: existing.id }, targets.toPlain());
    } else {
      await this.latRepo.insert({
        id: uuidv4(),
        userProfileId: profile.id,
        ...targets.toPlain(),
      });
    }

    return targets;
  }
}
