import React, { useMemo } from 'react';
import type { TaskScheduleBlock, PlanningConflict } from '@shared/types/domain';
import { CalendarBlock } from './CalendarBlock';

interface WeekViewProps {
  weekStart: Date; // Monday of the week
  blocks: TaskScheduleBlock[];
  conflicts: PlanningConflict[];
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const PIXELS_PER_MINUTE = 1.2;
const HOUR_HEIGHT = 60 * PIXELS_PER_MINUTE;

const DAY_LABELS = ['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab', 'Dom'];

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function getMinutesFromMidnight(iso: string): number {
  const d = new Date(iso);
  return d.getHours() * 60 + d.getMinutes();
}

function formatHour(hour: number): string {
  return `${hour.toString().padStart(2, '0')}:00`;
}

export function WeekView({ weekStart, blocks, conflicts }: WeekViewProps): React.JSX.Element {
  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart],
  );

  const blocksByDay = useMemo(
    () =>
      days.map((day) =>
        blocks.filter((b) => isSameDay(new Date(b.startTime), day)),
      ),
    [blocks, days],
  );

  const totalHeight = 24 * HOUR_HEIGHT;

  return (
    <div className="overflow-auto" style={{ maxHeight: '70vh' }}>
      {/* Header row */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200 grid" style={{ gridTemplateColumns: '56px repeat(7, 1fr)' }}>
        <div aria-hidden="true" />
        {days.map((day, i) => (
          <div key={i} className="px-1 py-2 text-center">
            <p className="text-xs font-medium text-gray-500">{DAY_LABELS[i]}</p>
            <p
              className={`text-sm font-bold ${isSameDay(day, new Date()) ? 'text-blue-600' : 'text-gray-800'}`}
              aria-label={day.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })}
            >
              {day.getDate()}
            </p>
          </div>
        ))}
      </div>

      {/* Time grid */}
      <div
        className="relative grid"
        style={{
          gridTemplateColumns: '56px repeat(7, 1fr)',
          height: `${totalHeight.toString()}px`,
        }}
      >
        {/* Hour labels column */}
        <div className="relative">
          {HOURS.map((hour) => (
            <div
              key={hour}
              className="absolute right-2 text-xs text-gray-400 leading-none"
              style={{ top: `${(hour * HOUR_HEIGHT).toString()}px` }}
              aria-hidden="true"
            >
              {formatHour(hour)}
            </div>
          ))}
        </div>

        {/* Day columns */}
        {days.map((_day, dayIndex) => (
          <div key={dayIndex} className="relative border-l border-gray-100">
            {/* Hour grid lines */}
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="absolute left-0 right-0 border-t border-gray-100"
                style={{ top: `${(hour * HOUR_HEIGHT).toString()}px` }}
                aria-hidden="true"
              />
            ))}

            {/* Blocks for this day */}
            {blocksByDay[dayIndex].map((block) => {
              const startMin = getMinutesFromMidnight(block.startTime);
              const endMin = getMinutesFromMidnight(block.endTime);
              const durationMin = Math.max(endMin - startMin, 15);
              const topPx = startMin * PIXELS_PER_MINUTE;
              const heightPx = Math.max(durationMin * PIXELS_PER_MINUTE, 20);

              return (
                <div
                  key={block.id}
                  className="absolute left-0.5 right-0.5"
                  style={{ top: `${topPx.toString()}px`, height: `${heightPx.toString()}px` }}
                >
                  <CalendarBlock
                    block={block}
                    conflicts={conflicts}
                    pixelsPerMinute={PIXELS_PER_MINUTE}
                    compact
                  />
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
