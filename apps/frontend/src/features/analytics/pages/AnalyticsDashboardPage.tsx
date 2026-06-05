import React from 'react';
import { LifeBalanceDashboard } from '../components/LifeBalanceDashboard';
import { TaskCompletionChart } from '../components/TaskCompletionChart';
import { PlanningRunsHistory } from '../components/PlanningRunsHistory';
import { MissedTasksIndicator } from '../components/MissedTasksIndicator';

/**
 * AnalyticsDashboardPage
 *
 * Orchestrates the four analytics sections (P4-FE-001..004):
 * - Life balance: planned/completed/target by category
 * - Task completion rate by category
 * - Planning runs history with status
 * - Missed and rescheduled task indicators
 *
 * All data is fetched independently per section so a failure in one
 * section does not block the others.
 */
export function AnalyticsDashboardPage(): React.JSX.Element {
  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="mt-1 text-sm text-gray-500">
          Resumen de tu rendimiento, balance de vida y planificaciones.
        </p>
      </div>

      {/* P4-FE-001: Life balance — real distribution vs target by category */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <LifeBalanceDashboard />
      </div>

      {/* Two-column grid on md+ screens for completion + missed indicators */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* P4-FE-002: Task completion rate by category */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <TaskCompletionChart />
        </div>

        {/* P4-FE-004: Missed and rescheduled task indicators */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <MissedTasksIndicator />
        </div>
      </div>

      {/* P4-FE-003: Planning runs history */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <PlanningRunsHistory />
      </div>
    </div>
  );
}
