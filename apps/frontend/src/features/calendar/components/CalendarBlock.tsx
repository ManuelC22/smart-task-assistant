import React, { useState } from 'react';
import type { TaskScheduleBlock, PlanningConflict } from '@shared/types/domain';
import { CATEGORY_COLORS, CATEGORY_LABELS, PRIORITY_LABELS } from '@shared/types/domain';

interface CalendarBlockProps {
  block: TaskScheduleBlock;
  conflicts: PlanningConflict[];
  /** Pixel height per minute, used by day/week views to size the block */
  pixelsPerMinute?: number;
  /** Whether to render as a compact pill (week view) or full block (day view) */
  compact?: boolean;
}

const PRIORITY_BORDER_COLOR: Record<TaskScheduleBlock['task']['priority'], string> = {
  low: '#9CA3AF',
  medium: '#FBBF24',
  high: '#F97316',
  critical: '#DC2626',
};

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', hour12: false });
}

function getDurationMinutes(startIso: string, endIso: string): number {
  return Math.round((new Date(endIso).getTime() - new Date(startIso).getTime()) / 60000);
}

export function CalendarBlock({
  block,
  conflicts,
  pixelsPerMinute = 1.5,
  compact = false,
}: CalendarBlockProps): React.JSX.Element {
  const [showConflictDetail, setShowConflictDetail] = useState(false);

  const categoryColor = CATEGORY_COLORS[block.task.category];
  const priorityBorderColor = PRIORITY_BORDER_COLOR[block.task.priority];
  const isSuggested = block.status === 'suggested';
  const durationMinutes = getDurationMinutes(block.startTime, block.endTime);
  const heightPx = Math.max(durationMinutes * pixelsPerMinute, compact ? 20 : 36);

  const blockConflicts = conflicts.filter((c) => c.blockIds.includes(block.id));
  const hasConflict = blockConflicts.length > 0;

  // Background: category color with opacity
  const bgColor = `${categoryColor}26`; // 15% opacity hex

  const blockStyle: React.CSSProperties = {
    height: compact ? undefined : `${heightPx.toString()}px`,
    backgroundColor: bgColor,
    borderLeftColor: priorityBorderColor,
    borderStyle: isSuggested ? 'dashed' : 'solid',
  };

  const priorityLabel = PRIORITY_LABELS[block.task.priority];
  const categoryLabel = CATEGORY_LABELS[block.task.category];

  return (
    <div className="relative">
      <article
        aria-label={`Bloque: ${block.task.title}, ${formatTime(block.startTime)} a ${formatTime(block.endTime)}`}
        className={[
          'rounded overflow-hidden border-l-4 cursor-default transition-shadow hover:shadow-md',
          'focus-within:ring-2 focus-within:ring-blue-500',
          compact ? 'px-1.5 py-0.5' : 'px-2 py-1',
        ].join(' ')}
        style={blockStyle}
      >
        {/* Status badge + conflict indicator */}
        <div className="flex items-start justify-between gap-1">
          <p className={`font-medium text-gray-900 leading-tight truncate ${compact ? 'text-xs' : 'text-xs'}`}>
            {block.task.title}
          </p>
          <div className="flex items-center gap-1 shrink-0">
            {/* Suggested vs confirmed — uses text label, not just color */}
            <span
              className={`text-xs rounded px-1 leading-tight ${isSuggested ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'}`}
              aria-label={isSuggested ? 'Bloque sugerido' : 'Bloque confirmado'}
            >
              {isSuggested ? 'S' : 'C'}
            </span>

            {/* Conflict indicator — accessible with aria-label */}
            {hasConflict && (
              <button
                type="button"
                aria-label={`Este bloque tiene ${blockConflicts.length.toString()} conflicto${blockConflicts.length > 1 ? 's' : ''}. Ver detalle`}
                className="text-amber-500 hover:text-amber-700 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-500 rounded"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowConflictDetail((prev) => !prev);
                }}
              >
                <span aria-hidden="true">!</span>
              </button>
            )}
          </div>
        </div>

        {!compact && (
          <div className="mt-0.5 flex flex-wrap gap-1 text-xs text-gray-600">
            <span aria-label={`Hora: ${formatTime(block.startTime)}`}>{formatTime(block.startTime)}</span>
            <span aria-hidden="true">–</span>
            <span>{formatTime(block.endTime)}</span>
          </div>
        )}

        {!compact && (
          <div className="mt-1 flex flex-wrap gap-1">
            <span
              className="inline-block rounded-full px-1.5 py-0.5 text-xs font-medium text-white"
              style={{ backgroundColor: categoryColor }}
              aria-label={`Categoria: ${categoryLabel}`}
            >
              {categoryLabel}
            </span>
            <span
              className="inline-block rounded-full px-1.5 py-0.5 text-xs font-medium border"
              style={{ borderColor: priorityBorderColor, color: priorityBorderColor }}
              aria-label={`Prioridad: ${priorityLabel}`}
            >
              {priorityLabel}
            </span>
          </div>
        )}
      </article>

      {/* Conflict tooltip panel */}
      {showConflictDetail && (
        <div
          role="tooltip"
          className="absolute z-20 left-0 top-full mt-1 w-64 rounded-lg border border-amber-200 bg-white p-3 shadow-lg text-xs"
        >
          <p className="font-semibold text-amber-700 mb-1">Conflictos detectados:</p>
          <ul className="space-y-1">
            {blockConflicts.map((c, i) => (
              <li key={i} className="text-gray-700">{c.description}</li>
            ))}
          </ul>
          <button
            type="button"
            className="mt-2 text-gray-400 hover:text-gray-600 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gray-400 rounded"
            onClick={() => { setShowConflictDetail(false); }}
          >
            Cerrar
          </button>
        </div>
      )}
    </div>
  );
}
