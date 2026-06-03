import React, { useMemo } from 'react';
import type { TaskScheduleBlock, PlanningConflict } from '@shared/types/domain';
import { CATEGORY_COLORS } from '@shared/types/domain';

interface MonthViewProps {
  month: Date; // any date within the target month
  blocks: TaskScheduleBlock[];
  conflicts: PlanningConflict[];
  onDayClick?: (date: Date) => void;
}

const DAY_LABELS = ['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab', 'Dom'];

function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function endOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

export function MonthView({ month, blocks, conflicts, onDayClick }: MonthViewProps): React.JSX.Element {
  const conflictBlockIds = useMemo(
    () => new Set(conflicts.flatMap((c) => c.blockIds)),
    [conflicts],
  );

  const calendarDays = useMemo(() => {
    const first = startOfMonth(month);
    const last = endOfMonth(month);

    // Monday = 0 index; getDay() Sunday=0, so shift
    let startDow = first.getDay() - 1;
    if (startDow < 0) startDow = 6;

    const days: (Date | null)[] = [];
    for (let i = 0; i < startDow; i++) days.push(null);
    for (let d = 1; d <= last.getDate(); d++) {
      days.push(new Date(month.getFullYear(), month.getMonth(), d));
    }
    // Fill trailing nulls to complete grid row
    while (days.length % 7 !== 0) days.push(null);
    return days;
  }, [month]);

  const blocksByDay = useMemo(() => {
    const map = new Map<string, TaskScheduleBlock[]>();
    blocks.forEach((b) => {
      const key = new Date(b.startTime).toDateString();
      if (!map.has(key)) map.set(key, []);
      const existing = map.get(key);
      if (existing) existing.push(b);
    });
    return map;
  }, [blocks]);

  const today = new Date();

  return (
    <div>
      {/* Day-of-week header */}
      <div className="grid grid-cols-7 border-b border-gray-200">
        {DAY_LABELS.map((label) => (
          <div key={label} className="py-2 text-center text-xs font-medium text-gray-500" aria-hidden="true">
            {label}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7">
        {calendarDays.map((day, i) => {
          if (!day) {
            return <div key={`empty-${i.toString()}`} className="min-h-20 border-b border-r border-gray-100 bg-gray-50" aria-hidden="true" />;
          }

          const dayBlocks = blocksByDay.get(day.toDateString()) ?? [];
          const isToday = isSameDay(day, today);
          const isCurrentMonth = isSameMonth(day, month);
          const hasConflict = dayBlocks.some((b) => conflictBlockIds.has(b.id));
          const MAX_VISIBLE = 3;

          return (
            <div
              key={day.toISOString()}
              className={[
                'min-h-20 border-b border-r border-gray-100 p-1 transition-colors',
                isCurrentMonth ? 'bg-white' : 'bg-gray-50',
                onDayClick ? 'cursor-pointer hover:bg-blue-50' : '',
              ].join(' ')}
              role={onDayClick ? 'button' : undefined}
              tabIndex={onDayClick ? 0 : undefined}
              aria-label={
                day.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }) +
                (dayBlocks.length > 0 ? `, ${dayBlocks.length.toString()} bloque${dayBlocks.length > 1 ? 's' : ''}` : '')
              }
              onClick={() => { onDayClick?.(day); }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onDayClick?.(day);
                }
              }}
            >
              <div className="flex items-center justify-between">
                <span
                  className={[
                    'flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium',
                    isToday ? 'bg-blue-600 text-white' : 'text-gray-700',
                  ].join(' ')}
                >
                  {day.getDate()}
                </span>
                {hasConflict && (
                  <span aria-label="Conflicto" title="Tiene conflictos" className="text-amber-500 text-xs">!</span>
                )}
              </div>

              {/* Block dots / pills */}
              <div className="mt-1 flex flex-col gap-0.5">
                {dayBlocks.slice(0, MAX_VISIBLE).map((block) => (
                  <div
                    key={block.id}
                    className="flex items-center gap-1 rounded px-1 text-xs leading-tight truncate"
                    style={{
                      backgroundColor: `${CATEGORY_COLORS[block.task.category]}26`,
                      borderLeft: `3px solid ${CATEGORY_COLORS[block.task.category]}`,
                      borderStyle: block.status === 'suggested' ? 'dashed' : 'solid',
                    }}
                    aria-label={`${block.task.title}, ${block.status === 'suggested' ? 'sugerido' : 'confirmado'}`}
                  >
                    <span className="truncate text-gray-800">{block.task.title}</span>
                  </div>
                ))}
                {dayBlocks.length > MAX_VISIBLE && (
                  <span className="text-xs text-gray-400 pl-1">
                    +{(dayBlocks.length - MAX_VISIBLE).toString()} mas
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
