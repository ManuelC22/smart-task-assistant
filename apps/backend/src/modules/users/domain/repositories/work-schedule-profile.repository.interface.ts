import { WorkScheduleProfile } from '../entities/work-schedule-profile.entity';

export interface IWorkScheduleProfileRepository {
  findByUserProfileId(userProfileId: string): Promise<WorkScheduleProfile | null>;
  upsert(profile: WorkScheduleProfile): Promise<void>;
}

export const WORK_SCHEDULE_PROFILE_REPOSITORY = Symbol('IWorkScheduleProfileRepository');
