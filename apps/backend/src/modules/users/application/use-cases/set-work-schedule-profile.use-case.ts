import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import {
  WorkScheduleProfile,
  WorkScheduleType,
  WORK_SCHEDULE_TYPES,
} from '../../domain/entities/work-schedule-profile.entity';
import {
  IUserProfileRepository,
  USER_PROFILE_REPOSITORY,
} from '../../domain/repositories/user-profile.repository.interface';
import {
  IWorkScheduleProfileRepository,
  WORK_SCHEDULE_PROFILE_REPOSITORY,
} from '../../domain/repositories/work-schedule-profile.repository.interface';

export interface SetWorkScheduleProfileInput {
  userId: string;
  scheduleType: WorkScheduleType;
  workDays?: number[] | null;
  workStartTime?: string | null;
  workEndTime?: string | null;
}

export interface WorkScheduleProfileResult {
  id: string;
  userProfileId: string;
  scheduleType: WorkScheduleType;
  workDays: number[] | null;
  workStartTime: string | null;
  workEndTime: string | null;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class SetWorkScheduleProfileUseCase {
  constructor(
    @Inject(USER_PROFILE_REPOSITORY)
    private readonly profileRepo: IUserProfileRepository,
    @Inject(WORK_SCHEDULE_PROFILE_REPOSITORY)
    private readonly scheduleRepo: IWorkScheduleProfileRepository,
  ) {}

  async execute(input: SetWorkScheduleProfileInput): Promise<WorkScheduleProfileResult> {
    if (!WORK_SCHEDULE_TYPES.includes(input.scheduleType)) {
      throw new BadRequestException(
        `Invalid schedule type. Must be one of: ${WORK_SCHEDULE_TYPES.join(', ')}`,
      );
    }

    const userProfile = await this.profileRepo.findByUserId(input.userId);
    if (!userProfile) {
      throw new NotFoundException('User profile not found');
    }

    const existing = await this.scheduleRepo.findByUserProfileId(userProfile.id);

    const now = new Date();
    const scheduleProfile = WorkScheduleProfile.create({
      id: existing?.id ?? uuidv4(),
      userProfileId: userProfile.id,
      scheduleType: input.scheduleType,
      workDays: input.workDays ?? null,
      workStartTime: input.workStartTime ?? null,
      workEndTime: input.workEndTime ?? null,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    });

    await this.scheduleRepo.upsert(scheduleProfile);

    return {
      id: scheduleProfile.id,
      userProfileId: scheduleProfile.userProfileId,
      scheduleType: scheduleProfile.scheduleType,
      workDays: scheduleProfile.workDays,
      workStartTime: scheduleProfile.workStartTime,
      workEndTime: scheduleProfile.workEndTime,
      createdAt: scheduleProfile.createdAt,
      updatedAt: scheduleProfile.updatedAt,
    };
  }
}
