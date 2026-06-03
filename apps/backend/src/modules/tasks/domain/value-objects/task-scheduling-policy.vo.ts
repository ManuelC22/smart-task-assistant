import { BadRequestException } from '@nestjs/common';
import { FlexibilityLevel } from '../enums/task.enums';

export interface TaskSchedulingPolicyProps {
  flexibilityLevel: FlexibilityLevel;
  estimatedDurationMinutes: number;
  isRecurring: boolean;
  recurrenceRule: object | null;
}

export class TaskSchedulingPolicy {
  readonly flexibilityLevel: FlexibilityLevel;
  readonly estimatedDurationMinutes: number;
  readonly isRecurring: boolean;
  readonly recurrenceRule: object | null;

  private constructor(props: TaskSchedulingPolicyProps) {
    this.flexibilityLevel = props.flexibilityLevel;
    this.estimatedDurationMinutes = props.estimatedDurationMinutes;
    this.isRecurring = props.isRecurring;
    this.recurrenceRule = props.recurrenceRule;
  }

  static create(props: TaskSchedulingPolicyProps): TaskSchedulingPolicy {
    if (props.estimatedDurationMinutes <= 0) {
      throw new BadRequestException('Task duration must be positive');
    }
    if (props.isRecurring && !props.recurrenceRule) {
      throw new BadRequestException('Recurring task must have a recurrence rule');
    }
    return new TaskSchedulingPolicy(props);
  }
}
