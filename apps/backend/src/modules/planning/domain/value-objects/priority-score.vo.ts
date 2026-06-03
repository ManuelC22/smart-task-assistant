import { TaskPriority, FlexibilityLevel } from '../../../tasks/domain/enums/task.enums';

export interface PriorityScoreInput {
  priority: TaskPriority;
  flexibilityLevel: FlexibilityLevel;
  dueDate: Date | null;
  postponeCount: number;
  now: Date;
}

const PRIORITY_BASE: Record<TaskPriority, number> = {
  [TaskPriority.CRITICAL]: 100,
  [TaskPriority.HIGH]: 75,
  [TaskPriority.MEDIUM]: 50,
  [TaskPriority.LOW]: 25,
};

const FLEXIBILITY_PENALTY: Record<FlexibilityLevel, number> = {
  [FlexibilityLevel.FIXED]: 0,
  [FlexibilityLevel.FLEXIBLE]: -5,
  [FlexibilityLevel.VERY_FLEXIBLE]: -10,
};

const DUE_DATE_BOOST_THRESHOLDS = [
  { hoursUntilDue: 24, boost: 30 },
  { hoursUntilDue: 72, boost: 20 },
  { hoursUntilDue: 168, boost: 10 },
];

const MAX_POSTPONE_BOOST = 20;
const POSTPONE_BOOST_PER_COUNT = 5;

export class PriorityScore {
  readonly value: number;

  private constructor(value: number) {
    this.value = value;
  }

  static calculate(input: PriorityScoreInput): PriorityScore {
    let score = PRIORITY_BASE[input.priority];

    score += FLEXIBILITY_PENALTY[input.flexibilityLevel];

    if (input.dueDate !== null) {
      const msUntilDue = input.dueDate.getTime() - input.now.getTime();
      const hoursUntilDue = msUntilDue / (1000 * 60 * 60);

      if (hoursUntilDue < 0) {
        score += 35;
      } else {
        for (const threshold of DUE_DATE_BOOST_THRESHOLDS) {
          if (hoursUntilDue <= threshold.hoursUntilDue) {
            score += threshold.boost;
            break;
          }
        }
      }
    }

    const postponeBoost = Math.min(
      input.postponeCount * POSTPONE_BOOST_PER_COUNT,
      MAX_POSTPONE_BOOST,
    );
    score += postponeBoost;

    return new PriorityScore(Math.max(0, Math.min(200, score)));
  }

  isHigherThan(other: PriorityScore): boolean {
    return this.value > other.value;
  }
}
