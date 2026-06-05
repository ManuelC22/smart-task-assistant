import React from 'react';
import type { TaskCategory, AnalyticsSummary } from '@shared/types/domain';
import { CATEGORY_LABELS } from '@shared/types/domain';
import { useAnalyticsSummary } from '../hooks/useAnalyticsSummary';

const CATEGORIES: TaskCategory[] = ['work', 'personal', 'health', 'social', 'leisure'];

interface MetricCardProps {
  label: string;
  value: number;
  description: string;
  variant: 'warning' | 'info' | 'neutral';
}

const VARIANT_STYLES: Record<MetricCardProps['variant'], string> = {
  warning: 'border-red-200 bg-red-50',
  info: 'border-amber-200 bg-amber-50',
  neutral: 'border-gray-200 bg-white',
};

const VALUE_STYLES: Record<MetricCardProps['variant'], string> = {
  warning: 'text-red-700',
  info: 'text-amber-700',
  neutral: 'text-gray-900',
};

function MetricCard({ label, value, description, variant }: MetricCardProps): React.JSX.Element {
  return (
    <div
      className={`rounded-lg border p-4 ${VARIANT_STYLES[variant]}`}
      aria-label={`${label}: ${value.toString()} ${description}`}
    >
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p className={`mt-1 text-3xl font-bold ${VALUE_STYLES[variant]}`}>{value}</p>
      <p className="mt-0.5 text-xs text-gray-500">{description}</p>
    </div>
  );
}

function SummaryOverview({ overall }: { overall: AnalyticsSummary['overall'] }): React.JSX.Element {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <MetricCard
        label="Tareas totales"
        value={overall.totalTasks}
        description="en el periodo"
        variant="neutral"
      />
      <MetricCard
        label="Completadas"
        value={overall.completedTasks}
        description="finalizadas a tiempo"
        variant="neutral"
      />
      <MetricCard
        label="Omitidas"
        value={overall.missedTasks}
        description="sin completar"
        variant={overall.missedTasks > 0 ? 'warning' : 'neutral'}
      />
      <MetricCard
        label="Reprogramadas"
        value={overall.rescheduledTasks}
        description="movidas de fecha"
        variant={overall.rescheduledTasks > 0 ? 'info' : 'neutral'}
      />
    </div>
  );
}

export function MissedTasksIndicator(): React.JSX.Element {
  const { data, isLoading, isError } = useAnalyticsSummary();

  if (isLoading) {
    return (
      <div
        className="flex items-center justify-center py-12"
        role="status"
        aria-label="Cargando indicadores de tareas omitidas"
      >
        <span className="h-7 w-7 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
      >
        No se pudieron cargar los indicadores de tareas. Intenta mas tarde.
      </div>
    );
  }

  if (!data) {
    return (
      <div className="py-8 text-center text-sm text-gray-500">
        No hay datos de tareas omitidas disponibles.
      </div>
    );
  }

  // Determine categories with notable misses or reschedules
  const categoriesWithIssues = CATEGORIES.filter(
    (cat) =>
      data.byCategory[cat].missedCount > 0 || data.byCategory[cat].rescheduledCount > 0,
  );

  return (
    <section aria-labelledby="missed-tasks-heading" className="space-y-5">
      <h3 id="missed-tasks-heading" className="text-sm font-semibold text-gray-700">
        Tareas omitidas y reprogramadas
      </h3>

      <SummaryOverview overall={data.overall} />

      {categoriesWithIssues.length > 0 ? (
        <div>
          <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
            Detalle por categoria
          </h4>
          <table
            className="w-full text-sm"
            aria-label="Tareas omitidas y reprogramadas por categoria"
          >
            <thead>
              <tr className="border-b border-gray-200">
                <th scope="col" className="py-2 text-left text-xs font-semibold text-gray-600">
                  Categoria
                </th>
                <th scope="col" className="py-2 text-right text-xs font-semibold text-gray-600">
                  Total
                </th>
                <th
                  scope="col"
                  className="py-2 text-right text-xs font-semibold text-red-600"
                >
                  {/* Not color-only: column header text also communicates meaning */}
                  Omitidas
                </th>
                <th
                  scope="col"
                  className="py-2 text-right text-xs font-semibold text-amber-600"
                >
                  Reprogramadas
                </th>
              </tr>
            </thead>
            <tbody>
              {categoriesWithIssues.map((cat) => {
                const stats = data.byCategory[cat];
                return (
                  <tr key={cat} className="border-b border-gray-100">
                    <td className="py-2 font-medium text-gray-800">{CATEGORY_LABELS[cat]}</td>
                    <td className="py-2 text-right text-gray-600">{stats.total}</td>
                    <td
                      className={`py-2 text-right font-semibold ${
                        stats.missedCount > 0 ? 'text-red-600' : 'text-gray-400'
                      }`}
                      aria-label={`${CATEGORY_LABELS[cat]}: ${stats.missedCount.toString()} omitidas`}
                    >
                      {stats.missedCount}
                    </td>
                    <td
                      className={`py-2 text-right font-semibold ${
                        stats.rescheduledCount > 0 ? 'text-amber-600' : 'text-gray-400'
                      }`}
                      aria-label={`${CATEGORY_LABELS[cat]}: ${stats.rescheduledCount.toString()} reprogramadas`}
                    >
                      {stats.rescheduledCount}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          Excelente: no hay tareas omitidas ni reprogramadas en el periodo actual.
        </div>
      )}
    </section>
  );
}
