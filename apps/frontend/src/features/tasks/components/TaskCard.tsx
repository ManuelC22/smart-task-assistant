import React from 'react';
import type { Task } from '@shared/types/domain';
import {
  CATEGORY_COLORS,
  CATEGORY_LABELS,
  PRIORITY_LABELS,
  STATUS_LABELS,
} from '@shared/types/domain';

// ── Priority border colors (Tailwind arbitrary values for dynamic use) ────────
// Note: we use inline style for dynamic colors to ensure CSP compatibility
// and avoid purging issues with dynamic class names

interface TaskCardProps {
  task: Task;
  onEdit?: (task: Task) => void;
  onComplete?: (id: string) => void;
  onPostpone?: (id: string) => void;
  onCancel?: (id: string) => void;
  onDelete?: (id: string) => void;
}

const PRIORITY_BORDER_COLOR: Record<Task['priority'], string> = {
  low: '#9CA3AF',
  medium: '#FBBF24',
  high: '#F97316',
  critical: '#DC2626',
};

const STATUS_BADGE_STYLES: Record<Task['status'], string> = {
  pending: 'bg-gray-100 text-gray-700',
  scheduled: 'bg-blue-100 text-blue-700',
  completed: 'bg-emerald-100 text-emerald-700',
  postponed: 'bg-yellow-100 text-yellow-700',
  cancelled: 'bg-red-100 text-red-700',
};

export function TaskCard({
  task,
  onEdit,
  onComplete,
  onPostpone,
  onCancel,
  onDelete,
}: TaskCardProps): React.JSX.Element {
  const categoryColor = CATEGORY_COLORS[task.category];
  const priorityBorder = PRIORITY_BORDER_COLOR[task.priority];
  const isActionable = task.status === 'pending' || task.status === 'scheduled';

  return (
    <article
      aria-label={`Tarea: ${task.title}`}
      className="relative rounded-lg bg-white shadow-sm border border-gray-200 overflow-hidden"
      style={{ borderLeft: `4px solid ${priorityBorder}` }}
    >
      {/* Category color strip at top */}
      <div className="h-1 w-full" style={{ backgroundColor: categoryColor }} aria-hidden="true" />

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-gray-900 truncate">{task.title}</h3>
            {task.description && (
              <p className="mt-1 text-xs text-gray-500 line-clamp-2">{task.description}</p>
            )}
          </div>

          <span
            className={`shrink-0 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_BADGE_STYLES[task.status]}`}
            aria-label={`Estado: ${STATUS_LABELS[task.status]}`}
          >
            {STATUS_LABELS[task.status]}
          </span>
        </div>

        {/* Meta row */}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-gray-500">
          {/* Category badge */}
          <span
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium text-white"
            style={{ backgroundColor: categoryColor }}
            aria-label={`Categoria: ${CATEGORY_LABELS[task.category]}`}
          >
            {CATEGORY_LABELS[task.category]}
          </span>

          {/* Priority indicator — uses both color and text label for accessibility */}
          <span
            className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-medium"
            style={{ borderColor: priorityBorder, color: priorityBorder }}
            aria-label={`Prioridad: ${PRIORITY_LABELS[task.priority]}`}
          >
            <span aria-hidden="true">
              {task.priority === 'critical' ? '!!!' : task.priority === 'high' ? '!!' : task.priority === 'medium' ? '!' : '–'}
            </span>
            {PRIORITY_LABELS[task.priority]}
          </span>

          <span aria-label={`Duracion: ${task.estimatedDuration.toString()} minutos`}>
            {task.estimatedDuration} min
          </span>

          {task.deadline && (
            <span aria-label={`Deadline: ${new Date(task.deadline).toLocaleDateString('es-CO')}`}>
              Vence: {new Date(task.deadline).toLocaleDateString('es-CO')}
            </span>
          )}
        </div>

        {/* Actions */}
        {(onEdit ?? onComplete ?? onPostpone ?? onCancel ?? onDelete) && (
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Acciones de la tarea">
            {onEdit && (
              <button
                type="button"
                onClick={() => { onEdit(task); }}
                className="text-xs text-blue-600 hover:text-blue-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
                aria-label={`Editar tarea: ${task.title}`}
              >
                Editar
              </button>
            )}
            {isActionable && onComplete && (
              <button
                type="button"
                onClick={() => { onComplete(task.id); }}
                className="text-xs text-emerald-600 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 rounded"
                aria-label={`Completar tarea: ${task.title}`}
              >
                Completar
              </button>
            )}
            {isActionable && onPostpone && (
              <button
                type="button"
                onClick={() => { onPostpone(task.id); }}
                className="text-xs text-yellow-600 hover:text-yellow-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-500 rounded"
                aria-label={`Posponer tarea: ${task.title}`}
              >
                Posponer
              </button>
            )}
            {isActionable && onCancel && (
              <button
                type="button"
                onClick={() => { onCancel(task.id); }}
                className="text-xs text-red-500 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded"
                aria-label={`Cancelar tarea: ${task.title}`}
              >
                Cancelar
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={() => { onDelete(task.id); }}
                className="text-xs text-gray-400 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 rounded"
                aria-label={`Eliminar tarea: ${task.title}`}
              >
                Eliminar
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
