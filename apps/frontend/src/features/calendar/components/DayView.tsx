import React, { useMemo } from 'react';
import type { TaskScheduleBlock, PlanningConflict } from '@shared/types/domain';
import { CalendarBlock } from './CalendarBlock';

interface DayViewProps {
  date: Date;
  blocks: TaskScheduleBlock[];
  conflicts: PlanningConflict[];
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const PIXELS_PER_MINUTE = 1.5; // 1.5px per minute = 90px per hour
const HOUR_HEIGHT = 60 * PIXELS_PER_MINUTE; // 90px

function getMinutesFromMidnight(iso: string): number {
  const d = new Date(iso);
  return d.getHours() * 60 + d.getMinutes();
}

function formatHour(hour: number): string {
  return `${hour.toString().padStart(2, '0')}:00`;
}

export function DayView({ date, blocks, conflicts }: DayViewProps): React.JSX.Element {
  const dayStart = useMemo(() => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
  }, [date]);

  const dayEnd = useMemo(() => {
    const d = new Date(date);
    d.setHours(23, 59, 59, 999);
    return d;
  }, [date]);

  // Filter blocks that belong to this day
  const dayBlocks = useMemo(
    () =>
      blocks.filter((b) => {
        const blockStart = new Date(b.startTime);
        return blockStart >= dayStart && blockStart <= dayEnd;
      }),
    [blocks, dayStart, dayEnd],
  );

  const totalHeight = 24 * HOUR_HEIGHT;

  return (
    <div className="relative overflow-auto" style={{ maxHeight: '70vh' }}>
      <div
        className="relative"
        style={{ height: `${totalHeight.toString()}px`, minWidth: '280px' }}
      >
        {/* Hour grid lines */}
        {HOURS.map((hour) => (
          <div
            key={hour}
            className="absolute left-0 right-0 flex"
            style={{ top: `${(hour * HOUR_HEIGHT).toString()}px`, height: `${HOUR_HEIGHT.toString()}px` }}
          >
            <div
              className="shrink-0 w-14 pr-2 text-right text-xs text-gray-400 leading-none pt-0.5"
              aria-hidden="true"
            >
              {formatHour(hour)}
            </div>
            <div className="flex-1 border-t border-gray-100" />
          </div>
        ))}

        {/* Task blocks — absolutely positioned by time */}
        <div className="absolute" style={{ left: '56px', right: '0', top: '0', bottom: '0' }}>
          {dayBlocks.map((block) => {
            const startMin = getMinutesFromMidnight(block.startTime);
            const endMin = getMinutesFromMidnight(block.endTime);
            const durationMin = Math.max(endMin - startMin, 15);
            const topPx = startMin * PIXELS_PER_MINUTE;
            const heightPx = Math.max(durationMin * PIXELS_PER_MINUTE, 36);

            return (
              <div
                key={block.id}
                className="absolute left-1 right-1"
                style={{
                  top: `${topPx.toString()}px`,
                  height: `${heightPx.toString()}px`,
                }}
              >
                <CalendarBlock
                  block={block}
                  conflicts={conflicts}
                  pixelsPerMinute={PIXELS_PER_MINUTE}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
