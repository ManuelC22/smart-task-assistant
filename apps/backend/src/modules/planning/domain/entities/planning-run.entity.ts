import { PlanningRunStatus } from '../enums/planning.enums';

export interface ScheduledTaskSlot {
  taskId: string;
  startsAt: Date;
  endsAt: Date;
  priorityScore: number;
  conflictDetected: boolean;
}

export interface PlanningRunProps {
  id: string;
  userId: string;
  ruleVersion: string;
  status: PlanningRunStatus;
  scheduledSlots: ScheduledTaskSlot[];
  lifeAreaDeviations: Record<string, number>;
  conflictCount: number;
  failureReason: string | null;
  completedAt: Date | null;
  createdAt: Date;
}

export class PlanningRun {
  readonly id: string;
  readonly userId: string;
  readonly ruleVersion: string;
  readonly status: PlanningRunStatus;
  readonly scheduledSlots: ScheduledTaskSlot[];
  readonly lifeAreaDeviations: Record<string, number>;
  readonly conflictCount: number;
  readonly failureReason: string | null;
  readonly completedAt: Date | null;
  readonly createdAt: Date;

  private constructor(props: PlanningRunProps) {
    this.id = props.id;
    this.userId = props.userId;
    this.ruleVersion = props.ruleVersion;
    this.status = props.status;
    this.scheduledSlots = props.scheduledSlots;
    this.lifeAreaDeviations = props.lifeAreaDeviations;
    this.conflictCount = props.conflictCount;
    this.failureReason = props.failureReason;
    this.completedAt = props.completedAt;
    this.createdAt = props.createdAt;
  }

  static create(props: PlanningRunProps): PlanningRun {
    return new PlanningRun(props);
  }

  isOwnedBy(userId: string): boolean {
    return this.userId === userId;
  }

  isCompleted(): boolean {
    return this.status === PlanningRunStatus.COMPLETED;
  }
}
