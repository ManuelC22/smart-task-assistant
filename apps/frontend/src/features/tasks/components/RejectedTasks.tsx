import React, { useState } from 'react';
import type { PlanningRunResult } from '@shared/types/domain';
import { CATEGORY_LABELS, PRIORITY_LABELS } from '@shared/types/domain';

interface RejectedTasksProps {
  rejectedTasks: PlanningRunResult['rejectedTasks'];
}

export function RejectedTasks({ rejectedTasks }: RejectedTasksProps): React.JSX.Element | null {
  const [isExpanded, setIsExpanded] = useState(false);

  if (rejectedTasks.length === 0) return null;

  return (
    <section
      aria-label="Tareas no programadas"
      className="rounded-lg border border-amber-200 bg-amber-50"
    >
      <button
        type="button"
        className="flex w-full items-center justify-between px-4 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-lg"
        aria-expanded={isExpanded}
        onClick={() => { setIsExpanded((prev) => !prev); }}
      >
        <div className="flex items-center gap-2">
          <span aria-hidden="true" className="text-amber-500 text-lg">!</span>
          <span className="text-sm font-semibold text-amber-800">
            {rejectedTasks.length} tarea{rejectedTasks.length !== 1 ? 's' : ''} no pudieron ser programadas
          </span>
        </div>
        <span aria-hidden="true" className="text-amber-600 text-sm">
          {isExpanded ? 'Ocultar' : 'Ver detalle'}
        </span>
      </button>

      {isExpanded && (
        <ul className="divide-y divide-amber-100 border-t border-amber-200" role="list">
          {rejectedTasks.map(({ taskId, task, reason }) => (
            <li key={taskId} className="px-4 py-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-900 truncate">{task.title}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                    <span>{CATEGORY_LABELS[task.category]}</span>
                    <span aria-hidden="true">·</span>
                    <span>Prioridad: {PRIORITY_LABELS[task.priority]}</span>
                    <span aria-hidden="true">·</span>
                    <span>{task.estimatedDuration} min</span>
                  </div>
                </div>
              </div>
              <p className="mt-2 text-xs text-amber-700 leading-relaxed">
                <span className="font-medium">Motivo: </span>{reason}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
