import React from 'react';
import type { TaskCategory, AnalyticsSummary } from '@shared/types/domain';
import { CATEGORY_COLORS, CATEGORY_LABELS } from '@shared/types/domain';
import { useAnalyticsSummary } from '../hooks/useAnalyticsSummary';

const CATEGORIES: TaskCategory[] = ['work', 'personal', 'health', 'social', 'leisure'];

// Aria-safe percentage label helper
function pctLabel(value: number): string {
  return `${value.toFixed(1)} por ciento`;
}

interface CompletionBarProps {
  category: TaskCategory;
  data: AnalyticsSummary['byCategory'][TaskCategory];
}

function CompletionBar({ category, data }: CompletionBarProps): React.JSX.Element {
  const color = CATEGORY_COLORS[category];
  const label = CATEGORY_LABELS[category];
  const rate = Math.min(Math.max(data.completionRate, 0), 100);

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-sm font-medium text-gray-800">
          {/* Color dot — supplemented by text label for accessibility */}
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: color }}
          />
          {label}
        </span>
        <span
          className="text-sm font-semibold text-gray-900"
          aria-label={`${label}: tasa de completado ${pctLabel(rate)}`}
        >
          {rate.toFixed(1)}%
        </span>
      </div>
      {/* Progress bar — visual only, aria value is on the label above */}
      <div
        role="progressbar"
        aria-valuenow={rate}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Tasa de completado ${label}: ${pctLabel(rate)}`}
        className="h-3 w-full overflow-hidden rounded-full bg-gray-100"
      >
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${rate.toString()}%`, backgroundColor: color }}
        />
      </div>
      <div className="flex justify-between text-xs text-gray-400">
        <span>{data.completed} completadas de {data.total}</span>
        {data.missedCount > 0 && (
          <span className="text-red-500" aria-label={`${data.missedCount.toString()} omitidas`}>
            {data.missedCount} omitidas
          </span>
        )}
      </div>
    </div>
  );
}

export function TaskCompletionChart(): React.JSX.Element {
  const { data, isLoading, isError } = useAnalyticsSummary();

  if (isLoading) {
    return (
      <div
        className="flex items-center justify-center py-12"
        role="status"
        aria-label="Cargando tasa de completado"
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
        No se pudo cargar la tasa de completado. Intenta mas tarde.
      </div>
    );
  }

  if (!data) {
    return (
      <div className="py-8 text-center text-sm text-gray-500">
        No hay datos de completado disponibles.
      </div>
    );
  }

  return (
    <section aria-labelledby="completion-chart-heading" className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 id="completion-chart-heading" className="text-sm font-semibold text-gray-700">
          Tasa de completado por categoria
        </h3>
        <span
          className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700"
          aria-label={`Tasa general: ${pctLabel(data.overall.completionRate)}`}
        >
          General: {data.overall.completionRate.toFixed(1)}%
        </span>
      </div>

      <div className="space-y-4">
        {CATEGORIES.map((cat) => (
          <CompletionBar key={cat} category={cat} data={data.byCategory[cat]} />
        ))}
      </div>
    </section>
  );
}
