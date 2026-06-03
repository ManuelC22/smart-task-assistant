import { TaskCategory, TaskPriority, TaskStatus, FlexibilityLevel } from '../enums/task.enums';

export interface TaskProps {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  category: TaskCategory;
  priority: TaskPriority;
  status: TaskStatus;
  estimatedDurationMinutes: number;
  dueDate: Date | null;
  scheduledAt: Date | null;
  flexibilityLevel: FlexibilityLevel;
  isRecurring: boolean;
  recurrenceRule: object | null;
  completedAt: Date | null;
  postponeCount: number;
  postponeReason: string | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export class Task {
  readonly id: string;
  readonly userId: string;
  readonly title: string;
  readonly description: string | null;
  readonly category: TaskCategory;
  readonly priority: TaskPriority;
  readonly status: TaskStatus;
  readonly estimatedDurationMinutes: number;
  readonly dueDate: Date | null;
  readonly scheduledAt: Date | null;
  readonly flexibilityLevel: FlexibilityLevel;
  readonly isRecurring: boolean;
  readonly recurrenceRule: object | null;
  readonly completedAt: Date | null;
  readonly postponeCount: number;
  readonly postponeReason: string | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly deletedAt: Date | null;

  private constructor(props: TaskProps) {
    Object.assign(this, props);
    // typescript workaround for readonly
    this.id = props.id;
    this.userId = props.userId;
    this.title = props.title;
    this.description = props.description;
    this.category = props.category;
    this.priority = props.priority;
    this.status = props.status;
    this.estimatedDurationMinutes = props.estimatedDurationMinutes;
    this.dueDate = props.dueDate;
    this.scheduledAt = props.scheduledAt;
    this.flexibilityLevel = props.flexibilityLevel;
    this.isRecurring = props.isRecurring;
    this.recurrenceRule = props.recurrenceRule;
    this.completedAt = props.completedAt;
    this.postponeCount = props.postponeCount;
    this.postponeReason = props.postponeReason;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
    this.deletedAt = props.deletedAt;
  }

  static create(props: TaskProps): Task {
    return new Task(props);
  }

  isOwnedBy(userId: string): boolean {
    return this.userId === userId;
  }

  canBeCompleted(): boolean {
    return this.status === TaskStatus.PENDING || this.status === TaskStatus.IN_PROGRESS;
  }

  canBePostponed(): boolean {
    return this.status === TaskStatus.PENDING || this.status === TaskStatus.IN_PROGRESS;
  }
}
