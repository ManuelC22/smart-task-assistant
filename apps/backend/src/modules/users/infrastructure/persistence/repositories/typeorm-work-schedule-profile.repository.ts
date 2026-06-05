import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IWorkScheduleProfileRepository } from '../../../domain/repositories/work-schedule-profile.repository.interface';
import { WorkScheduleProfile } from '../../../domain/entities/work-schedule-profile.entity';
import { WorkScheduleProfileOrmEntity } from '../work-schedule-profile.orm-entity';

@Injectable()
export class TypeOrmWorkScheduleProfileRepository implements IWorkScheduleProfileRepository {
  constructor(
    @InjectRepository(WorkScheduleProfileOrmEntity)
    private readonly repo: Repository<WorkScheduleProfileOrmEntity>,
  ) {}

  async findByUserProfileId(userProfileId: string): Promise<WorkScheduleProfile | null> {
    const orm = await this.repo.findOne({ where: { userProfileId } });
    if (!orm) return null;
    return WorkScheduleProfile.create({
      id: orm.id,
      userProfileId: orm.userProfileId,
      scheduleType: orm.scheduleType,
      workDays: orm.workDays,
      workStartTime: orm.workStartTime,
      workEndTime: orm.workEndTime,
      createdAt: orm.createdAt,
      updatedAt: orm.updatedAt,
    });
  }

  async upsert(profile: WorkScheduleProfile): Promise<void> {
    await this.repo.upsert(
      {
        id: profile.id,
        userProfileId: profile.userProfileId,
        scheduleType: profile.scheduleType,
        workDays: profile.workDays,
        workStartTime: profile.workStartTime,
        workEndTime: profile.workEndTime,
      },
      { conflictPaths: ['userProfileId'] },
    );
  }
}
