// ── Schedule profile ─────────────────────────────────────────────────────────
export type ScheduleType =
  | 'weekday_9h'
  | 'monday_saturday_7h_8h'
  | 'independent_flexible';

// ── Life area targets — the five values must sum to 100 ─────────────────────
export interface LifeAreaTargets {
  work: number;
  personal: number;
  health: number;
  social: number;
  leisure: number;
}

// ── Availability windows ─────────────────────────────────────────────────────
export type DayOfWeek =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday';

export interface AvailabilityWindow {
  dayOfWeek: DayOfWeek;
  startTime: string; // HH:mm
  endTime: string; // HH:mm
}

// ── User ─────────────────────────────────────────────────────────────────────
export interface UserProfile {
  id: string;
  email: string;
  name: string;
  timezone: string;
  language: string;
  onboardingCompleted: boolean;
  scheduleType: ScheduleType | null;
  availability: AvailabilityWindow[];
  lifeAreaTargets: LifeAreaTargets | null;
}

// ── Task domain types ─────────────────────────────────────────────────────────
export type TaskCategory = 'work' | 'personal' | 'health' | 'social' | 'leisure';
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';
export type TaskStatus = 'pending' | 'scheduled' | 'completed' | 'postponed' | 'cancelled';
export type FlexibilityLevel = 'fixed' | 'flexible' | 'very_flexible';

export interface Task {
  id: string;
  title: string;
  description?: string;
  category: TaskCategory;
  priority: TaskPriority;
  status: TaskStatus;
  estimatedDuration: number; // minutes
  deadline?: string; // ISO date
  flexibility: FlexibilityLevel;
  preferredWindow?: string;
  recurrence?: string;
  createdAt: string;
  updatedAt: string;
}

// ── Planning types ─────────────────────────────────────────────────────────────
export interface TaskScheduleBlock {
  id: string;
  taskId: string;
  task: Task;
  startTime: string; // ISO datetime
  endTime: string; // ISO datetime
  status: 'suggested' | 'confirmed';
  conflictsWith?: string[]; // block IDs
}

export interface RejectedTask {
  taskId: string;
  task: Task;
  reason: string;
}

export interface PlanningConflict {
  blockIds: string[];
  description: string;
}

export interface PlanningRunResult {
  id: string;
  createdAt: string;
  scheduledBlocks: TaskScheduleBlock[];
  rejectedTasks: RejectedTask[];
  conflicts: PlanningConflict[];
  lifeBalanceImpact: Record<TaskCategory, number>;
  rulesVersion: string;
}

// ── Analytics types ───────────────────────────────────────────────────────────
export interface LifeBalanceData {
  targets: Record<TaskCategory, number>;
  actual: Record<TaskCategory, number>;
  plannedHours: Record<TaskCategory, number>;
  completedHours: Record<TaskCategory, number>;
  deviations: Record<TaskCategory, number>;
}

// ── Analytics summary types ───────────────────────────────────────────────────
export interface CategoryCompletionRate {
  total: number;
  completed: number;
  completionRate: number; // 0–100
  missedCount: number;
  rescheduledCount: number;
}

export interface AnalyticsSummary {
  overall: {
    completionRate: number; // 0–100
    rescheduledRate: number; // 0–100
    conflictRate: number; // 0–100
    totalTasks: number;
    completedTasks: number;
    missedTasks: number;
    rescheduledTasks: number;
  };
  byCategory: Record<TaskCategory, CategoryCompletionRate>;
}

// ── Planning run history types ────────────────────────────────────────────────
export type PlanningRunStatus = 'success' | 'partial' | 'failed';

export interface PlanningRunHistoryItem {
  id: string;
  createdAt: string; // ISO datetime
  status: PlanningRunStatus;
  scheduledBlocksCount: number;
  rejectedTasksCount: number;
  conflictsCount: number;
  rulesVersion: string;
}

export interface PlanningRunsHistoryPage {
  items: PlanningRunHistoryItem[];
  total: number;
  page: number;
  pageSize: number;
}

// ── Visual constants ──────────────────────────────────────────────────────────
export const CATEGORY_COLORS: Record<TaskCategory, string> = {
  work: '#3B82F6',
  personal: '#8B5CF6',
  health: '#10B981',
  social: '#F59E0B',
  leisure: '#EC4899',
};

export const CATEGORY_LABELS: Record<TaskCategory, string> = {
  work: 'Trabajo',
  personal: 'Personal',
  health: 'Salud',
  social: 'Social',
  leisure: 'Ocio',
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Baja',
  medium: 'Media',
  high: 'Alta',
  critical: 'Critica',
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  pending: 'Pendiente',
  scheduled: 'Programada',
  completed: 'Completada',
  postponed: 'Pospuesta',
  cancelled: 'Cancelada',
};

export const FLEXIBILITY_LABELS: Record<FlexibilityLevel, string> = {
  fixed: 'Fija',
  flexible: 'Flexible',
  very_flexible: 'Muy flexible',
};
