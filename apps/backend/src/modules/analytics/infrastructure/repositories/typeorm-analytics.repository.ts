import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import {
  IAnalyticsRepository,
  PlannedVsCompletedRow,
  RescheduledMissedRate,
  ConflictRateResult,
  PlanningRunHistoryPage,
  PlanningRunHistoryRow,
} from '../../application/ports/analytics.repository.port';
import { CategoryRate } from '../../domain/value-objects/completion-rate.vo';

interface CompletionRateRow {
  category: string;
  total: string;
  completed: string;
}

interface PlannedVsCompletedRawRow {
  category: string;
  planned_minutes: string;
  completed_minutes: string;
}

interface RescheduledMissedRawRow {
  total: string;
  rescheduled: string;
  missed: string;
}

interface ConflictRateRawRow {
  total_slots: string;
  conflict_slots: string;
}

interface PlanningRunRawRow {
  id: string;
  rule_version: string;
  status: string;
  conflict_count: string;
  failure_reason: string | null;
  completed_at: Date | null;
  created_at: Date;
}

interface CountRow {
  count: string;
}

@Injectable()
export class TypeOrmAnalyticsRepository implements IAnalyticsRepository {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async getCompletionRateByCategory(userId: string, from: Date, to: Date): Promise<CategoryRate[]> {

    const rows: CompletionRateRow[] = await this.dataSource.query(
      `SELECT category,
              COUNT(*) AS total,
              COUNT(*) FILTER (WHERE status = 'completed') AS completed
       FROM tasks
       WHERE user_id = $1
         AND deleted_at IS NULL
         AND created_at >= $2
         AND created_at <= $3
       GROUP BY category`,
      [userId, from, to],
    );

    return rows.map((r) => {
      const total = parseInt(r.total, 10);
      const completed = parseInt(r.completed, 10);
      return {
        category: r.category,
        total,
        completed,
        completionRate: total > 0 ? completed / total : 0,
      };
    });
  }

  async getPlannedVsCompleted(userId: string, from: Date, to: Date): Promise<PlannedVsCompletedRow[]> {

    const rows: PlannedVsCompletedRawRow[] = await this.dataSource.query(
      `SELECT category,
              COALESCE(SUM(estimated_duration_minutes), 0) AS planned_minutes,
              COALESCE(SUM(CASE WHEN status = 'completed' THEN estimated_duration_minutes ELSE 0 END), 0) AS completed_minutes
       FROM tasks
       WHERE user_id = $1
         AND deleted_at IS NULL
         AND created_at >= $2
         AND created_at <= $3
       GROUP BY category`,
      [userId, from, to],
    );

    return rows.map((r) => ({
      category: r.category,
      plannedMinutes: parseInt(r.planned_minutes, 10),
      completedMinutes: parseInt(r.completed_minutes, 10),
    }));
  }

  async getRescheduledAndMissedRate(userId: string, from: Date, to: Date): Promise<RescheduledMissedRate> {

    const result: RescheduledMissedRawRow[] = await this.dataSource.query(
      `SELECT COUNT(*) AS total,
              COUNT(*) FILTER (WHERE postpone_count > 0) AS rescheduled,
              COUNT(*) FILTER (WHERE status = 'cancelled' AND due_date < NOW()) AS missed
       FROM tasks
       WHERE user_id = $1
         AND deleted_at IS NULL
         AND created_at >= $2
         AND created_at <= $3`,
      [userId, from, to],
    );

    const row = result[0];
    const total = parseInt(row.total, 10);
    const rescheduledCount = parseInt(row.rescheduled, 10);
    const missedCount = parseInt(row.missed, 10);

    return {
      totalTasks: total,
      rescheduledCount,
      missedCount,
      rescheduledRate: total > 0 ? rescheduledCount / total : 0,
      missedRate: total > 0 ? missedCount / total : 0,
    };
  }

  async getCalendarConflictRate(userId: string, from: Date, to: Date): Promise<ConflictRateResult> {

    const result: ConflictRateRawRow[] = await this.dataSource.query(
      `SELECT COUNT(*) AS total_slots,
              COUNT(*) FILTER (WHERE conflict_detected = true) AS conflict_slots
       FROM (
         SELECT jsonb_array_elements(scheduled_slots)->>'conflictDetected' = 'true' AS conflict_detected
         FROM planning_runs
         WHERE user_id = $1
           AND status = 'completed'
           AND created_at >= $2
           AND created_at <= $3
       ) subq`,
      [userId, from, to],
    );

    const row = result[0];
    const totalSlots = parseInt(row.total_slots, 10);
    const conflictSlots = parseInt(row.conflict_slots, 10);

    return {
      totalSlots,
      conflictSlots,
      conflictRate: totalSlots > 0 ? conflictSlots / totalSlots : 0,
    };
  }

  async getPlanningRunHistory(userId: string, page: number, limit: number): Promise<PlanningRunHistoryPage> {
    const offset = (page - 1) * limit;


    const rows: PlanningRunRawRow[] = await this.dataSource.query(
      `SELECT id, rule_version, status, conflict_count, failure_reason, completed_at, created_at
       FROM planning_runs
       WHERE user_id = $1
       ORDER BY created_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset],
    );

    const countResult: CountRow[] = await this.dataSource.query(
      `SELECT COUNT(*) AS count FROM planning_runs WHERE user_id = $1`,
      [userId],
    );

    const data: PlanningRunHistoryRow[] = rows.map((r) => ({
      id: r.id,
      ruleVersion: r.rule_version,
      status: r.status,
      conflictCount: parseInt(r.conflict_count, 10),
      failureReason: r.failure_reason,
      completedAt: r.completed_at,
      createdAt: r.created_at,
    }));

    return {
      data,
      total: parseInt(countResult[0].count, 10),
      page,
      limit,
    };
  }
}
