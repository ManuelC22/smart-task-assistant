export type WorkScheduleType = 'standard_9_5' | 'flexible' | 'shift' | 'custom';

export const WORK_SCHEDULE_TYPES: WorkScheduleType[] = [
  'standard_9_5',
  'flexible',
  'shift',
  'custom',
];

export interface WorkScheduleProfileProps {
  id: string;
  userProfileId: string;
  scheduleType: WorkScheduleType;
  workDays: number[] | null;
  workStartTime: string | null;
  workEndTime: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export class WorkScheduleProfile {
  readonly id: string;
  readonly userProfileId: string;
  readonly scheduleType: WorkScheduleType;
  readonly workDays: number[] | null;
  readonly workStartTime: string | null;
  readonly workEndTime: string | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;

  private constructor(props: WorkScheduleProfileProps) {
    this.id = props.id;
    this.userProfileId = props.userProfileId;
    this.scheduleType = props.scheduleType;
    this.workDays = props.workDays ?? null;
    this.workStartTime = props.workStartTime ?? null;
    this.workEndTime = props.workEndTime ?? null;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }

  static create(props: WorkScheduleProfileProps): WorkScheduleProfile {
    if (!WORK_SCHEDULE_TYPES.includes(props.scheduleType)) {
      throw new Error(
        `Invalid schedule type: ${props.scheduleType}. Must be one of: ${WORK_SCHEDULE_TYPES.join(', ')}`,
      );
    }
    return new WorkScheduleProfile(props);
  }
}
