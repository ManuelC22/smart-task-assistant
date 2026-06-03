import React from 'react';
import { useLifeBalance } from '../hooks/useLifeBalance';
import { LifeBalanceChart } from './LifeBalanceChart';
import type { TaskCategory } from '@shared/types/domain';
import { CATEGORY_LABELS } from '@shared/types/domain';

const CATEGORIES: TaskCategory[] = ['work', 'personal', 'health', 'social', 'leisure'];

export function LifeBalanceDashboard(): React.JSX.Element {
  const { data, isLoading, isError, error } = useLifeBalance();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16" role="status" aria-label="Cargando balance de vida">
        <span className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
      >
        No se pudo cargar el balance de vida. Por favor intenta mas tarde.
        {/* Note: raw error not exposed to avoid leaking internal details */}
        {error instanceof Error ? '' : ''}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="py-8 text-center text-sm text-gray-500">
        No hay datos de balance de vida disponibles.
      </div>
    );
  }

  return (
    <section aria-labelledby="life-balance-heading" className="space-y-6">
      <h2 id="life-balance-heading" className="text-xl font-bold text-gray-900">
        Balance de vida
      </h2>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {CATEGORIES.map((cat) => {
          const target = data.targets[cat];
          const actual = data.actual[cat];
          const deviation = data.deviations[cat];
          const isOver = deviation > 0;
          const isUnder = deviation < 0;

          return (
            <div
              key={cat}
              className="rounded-lg border border-gray-200 bg-white p-3 text-center shadow-sm"
              aria-label={`${CATEGORY_LABELS[cat]}: real ${actual.toFixed(1)} por ciento, objetivo ${target.toString()} por ciento`}
            >
              <p className="text-xs font-medium text-gray-500">{CATEGORY_LABELS[cat]}</p>
              <p className="mt-1 text-xl font-bold text-gray-900">{actual.toFixed(1)}%</p>
              <p className="text-xs text-gray-400">Obj: {target}%</p>
              {deviation !== 0 && (
                <p
                  className={`mt-1 text-xs font-semibold ${isOver ? 'text-emerald-600' : isUnder ? 'text-red-500' : ''}`}
                  aria-label={`Desviacion: ${isOver ? 'exceso' : 'deficit'} de ${Math.abs(deviation).toFixed(1)} por ciento`}
                >
                  {isOver ? '+' : ''}{deviation.toFixed(1)}%
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* Bar chart comparison */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <h3 className="mb-4 text-sm font-semibold text-gray-700">
          Objetivo vs real por categoria
        </h3>
        <LifeBalanceChart data={data} />
      </div>

      {/* Hours breakdown */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <h3 className="mb-4 text-sm font-semibold text-gray-700">Horas por categoria</h3>
        <table className="w-full text-sm" aria-label="Horas planificadas y completadas por categoria">
          <thead>
            <tr className="border-b border-gray-200">
              <th scope="col" className="py-2 text-left text-xs font-semibold text-gray-600">Categoria</th>
              <th scope="col" className="py-2 text-right text-xs font-semibold text-gray-600">Planificadas</th>
              <th scope="col" className="py-2 text-right text-xs font-semibold text-gray-600">Completadas</th>
            </tr>
          </thead>
          <tbody>
            {CATEGORIES.map((cat) => (
              <tr key={cat} className="border-b border-gray-100">
                <td className="py-2 text-gray-800">{CATEGORY_LABELS[cat]}</td>
                <td className="py-2 text-right text-gray-600">
                  {data.plannedHours[cat].toFixed(1)}h
                </td>
                <td className="py-2 text-right font-semibold text-gray-900">
                  {data.completedHours[cat].toFixed(1)}h
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
