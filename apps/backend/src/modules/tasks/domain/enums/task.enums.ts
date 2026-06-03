export enum TaskCategory {
  WORK = 'work',
  HEALTH = 'health',
  FAMILY = 'family',
  SOCIAL = 'social',
  LEARNING = 'learning',
  LEISURE = 'leisure',
  OTHER = 'other',
}

export enum TaskPriority {
  CRITICAL = 'critical',
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
}

export enum TaskStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  POSTPONED = 'postponed',
}

export enum FlexibilityLevel {
  FIXED = 'fixed',
  FLEXIBLE = 'flexible',
  VERY_FLEXIBLE = 'very_flexible',
}
