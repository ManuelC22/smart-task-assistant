import React from 'react';
import type { TaskCategory, LifeBalanceData } from '@shared/types/domain';
import { CATEGORY_COLORS, CATEGORY_LABELS } from '@shared/types/domain';

interface LifeBalanceChartProps {
  data: LifeBalanceData;
}

const CATEGORIES: TaskCategory[] = ['work', 'personal', 'health', 'social', 'leisure'];

// Pure SVG bar chart — no external chart library required
export function LifeBalanceChart({ data }: LifeBalanceChartProps): React.JSX.Element {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[400px] border-collapse text-sm" aria-label="Balance de vida por categoria">
        <thead>
          <tr className="border-b border-gray-200">
            <th scope="col" className="py-2 pr-4 text-left text-xs font-semibold text-gray-600 w-28">
              Categoria
            </th>
            <th scope="col" className="py-2 pr-4 text-right text-xs font-semibold text-gray-600 w-16">
              Objetivo
            </th>
            <th scope="col" className="py-2 pr-4 text-right text-xs font-semibold text-gray-600 w-16">
              Real
            </th>
            <th scope="col" className="py-2 pr-4 text-right text-xs font-semibold text-gray-600 w-20">
              Desviacion
            </th>
            <th scope="col" className="py-2 text-left text-xs font-semibold text-gray-600">
              Barras
            </th>
          </tr>
        </thead>
        <tbody>
          {CATEGORIES.map((cat) => {
            const target = data.targets[cat];
            const actual = data.actual[cat];
            const deviation = data.deviations[cat];
            const isPositive = deviation >= 0;
            const color = CATEGORY_COLORS[cat];
            const maxBar = 100; // percentage scale

            return (
              <tr key={cat} className="border-b border-gray-100">
                <td className="py-3 pr-4">
                  <span
                    className="inline-flex items-center gap-1.5 font-medium text-gray-800"
                    aria-label={`Categoria: ${CATEGORY_LABELS[cat]}`}
                  >
                    <span
                      aria-hidden="true"
                      className="inline-block h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    {CATEGORY_LABELS[cat]}
                  </span>
                </td>
                <td className="py-3 pr-4 text-right text-gray-600">{target}%</td>
                <td className="py-3 pr-4 text-right font-semibold text-gray-900">{actual.toFixed(1)}%</td>
                <td
                  className={`py-3 pr-4 text-right font-semibold ${isPositive ? 'text-emerald-600' : 'text-red-500'}`}
                  aria-label={`Desviacion: ${isPositive ? '+' : ''}${deviation.toFixed(1)} por ciento`}
                >
                  {isPositive ? '+' : ''}{deviation.toFixed(1)}%
                </td>
                <td className="py-3">
                  <div className="flex flex-col gap-1">
                    {/* Target bar */}
                    <div className="relative h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full opacity-40"
                        style={{
                          width: `${Math.min((target / maxBar) * 100, 100).toString()}%`,
                          backgroundColor: color,
                        }}
                        aria-hidden="true"
                      />
                    </div>
                    {/* Actual bar */}
                    <div className="relative h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min((actual / maxBar) * 100, 100).toString()}%`,
                          backgroundColor: color,
                        }}
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                  <div className="flex justify-between text-xs text-gray-400 mt-0.5" aria-hidden="true">
                    <span>Obj</span>
                    <span>Real</span>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Legend */}
      <div className="mt-3 flex flex-wrap gap-4 text-xs text-gray-500">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-4 rounded-full bg-gray-300 opacity-60" aria-hidden="true" />
          Objetivo (barra superior, opaca)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2 w-4 rounded-full bg-blue-400" aria-hidden="true" />
          Real (barra inferior, solida)
        </span>
      </div>
    </div>
  );
}
