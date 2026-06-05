import { CategoryRate } from '../../domain/value-objects/completion-rate.vo';

export interface PlannedVsCompletedRow {
  category: string;
  plannedMinutes: number;
  completedMinutes: number;
}

export interface RescheduledMissedRate {
  totalTasks: number;
  rescheduledCount: number;
  missedCount: number;
  rescheduledRate: number;
  missedRate: number;
}

export interface ConflictRateResult {
  totalSlots: number;
  conflictSlots: number;
  conflictRate: number;
}

export interface PlanningRunHistoryRow {
  id: string;
  ruleVersion: string;
  status: string;
  conflictCount: number;
  failureReason: string | null;
  completedAt: Date | null;
  createdAt: Date;
}

export interface PlanningRunHistoryPage {
  data: PlanningRunHistoryRow[];
  total: number;
  page: number;
  limit: number;
}

export interface IAnalyticsRepository {
  getCompletionRateByCategory(userId: string, from: Date, to: Date): Promise<CategoryRate[]>;
  getPlannedVsCompleted(userId: string, from: Date, to: Date): Promise<PlannedVsCompletedRow[]>;
  getRescheduledAndMissedRate(userId: string, from: Date, to: Date): Promise<RescheduledMissedRate>;
  getCalendarConflictRate(userId: string, from: Date, to: Date): Promise<ConflictRateResult>;
  getPlanningRunHistory(
    userId: string,
    page: number,
    limit: number,
  ): Promise<PlanningRunHistoryPage>;
}

export const ANALYTICS_REPOSITORY = Symbol('IAnalyticsRepository');
