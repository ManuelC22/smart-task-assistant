import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ILifeAreaTargetsPort } from '../../application/ports/life-area-targets.port';
import { LifeAreaTargetPercent } from '../../domain/value-objects/life-area-deviation.vo';
import { LifeArea } from '../../domain/enums/planning.enums';
import { UserProfileOrmEntity } from '../../../users/infrastructure/persistence/user-profile.orm-entity';

@Injectable()
export class TypeOrmLifeAreaTargetsAdapter implements ILifeAreaTargetsPort {
  constructor(
    @InjectRepository(UserProfileOrmEntity)
    private readonly profileRepo: Repository<UserProfileOrmEntity>,
  ) {}

  async getTargetsByUserId(userId: string): Promise<LifeAreaTargetPercent | null> {
    const profile = await this.profileRepo.findOne({
      where: { userId },
      relations: ['lifeAreaTargets'],
    });

    const lat = profile?.lifeAreaTargets;
    if (!lat) return null;

    return {
      [LifeArea.WORK]: lat.work,
      [LifeArea.HEALTH]: lat.health,
      [LifeArea.FAMILY]: lat.family,
      [LifeArea.SOCIAL]: lat.social,
      [LifeArea.LEARNING]: lat.learning,
      [LifeArea.LEISURE]: lat.leisure,
      [LifeArea.OTHER]: lat.other,
    };
  }
}
