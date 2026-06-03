import React, { useState, useMemo } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { DayView } from '@features/calendar/components/DayView';
import { WeekView } from '@features/calendar/components/WeekView';
import { MonthView } from '@features/calendar/components/MonthView';
import { PlanningRunButton } from '@features/calendar/components/PlanningRunButton';
import { ConflictIndicator } from '@features/calendar/components/ConflictIndicator';
import { RejectedTasks } from '@features/tasks/components/RejectedTasks';
import { useLatestPlanningRun } from '@features/calendar/hooks/usePlanningRuns';
import { Button } from '@shared/components/ui/Button';

export const Route = createFileRoute('/_authenticated/calendar')({
  component: CalendarPage,
});

type CalendarView = 'day' | 'week' | 'month';

function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  // Monday = 0 index; shift from Sunday=0 convention
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function addMonths(date: Date, months: number): Date {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
}

function formatDateLabel(view: CalendarView, date: Date): string {
  if (view === 'day') {
    return date.toLocaleDateString('es-CO', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }
  if (view === 'week') {
    const end = addDays(date, 6);
    return `${date.toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })} – ${end.toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })}`;
  }
  return date.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' });
}

const VIEW_LABELS: Record<CalendarView, string> = {
  day: 'Dia',
  week: 'Semana',
  month: 'Mes',
};

function CalendarPage(): React.JSX.Element {
  const [view, setView] = useState<CalendarView>('week');
  const [currentDate, setCurrentDate] = useState<Date>(() => new Date());

  // Loads the latest planning run from the backend — survives page refresh
  const { data: planningResult, isLoading, isError } = useLatestPlanningRun();

  const blocks = planningResult?.scheduledBlocks ?? [];
  const conflicts = planningResult?.conflicts ?? [];
  const rejectedTasks = planningResult?.rejectedTasks ?? [];

  const weekStart = useMemo(() => getWeekStart(currentDate), [currentDate]);

  const handlePrev = (): void => {
    if (view === 'day') setCurrentDate((d) => addDays(d, -1));
    else if (view === 'week') setCurrentDate((d) => addDays(d, -7));
    else setCurrentDate((d) => addMonths(d, -1));
  };

  const handleNext = (): void => {
    if (view === 'day') setCurrentDate((d) => addDays(d, 1));
    else if (view === 'week') setCurrentDate((d) => addDays(d, 7));
    else setCurrentDate((d) => addMonths(d, 1));
  };

  const handleToday = (): void => {
    setCurrentDate(new Date());
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Calendario</h1>
        <PlanningRunButton />
      </div>

      {/* Loading state */}
      {isLoading && (
        <div
          className="flex justify-center py-8"
          role="status"
          aria-label="Cargando plan de tareas"
        >
          <span className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </div>
      )}

      {/* Error loading latest run */}
      {isError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          No se pudo cargar el plan de tareas. Intenta recargar la pagina.
        </div>
      )}

      {/* Conflicts summary */}
      {!isLoading && conflicts.length > 0 && (
        <ConflictIndicator
          count={conflicts.length}
          descriptions={conflicts.map((c) => c.description)}
        />
      )}

      {/* Calendar controls */}
      {!isLoading && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-gray-200 bg-white px-4 py-3">
          {/* View toggle */}
          <div
            role="group"
            aria-label="Vista del calendario"
            className="flex rounded-lg border border-gray-200 overflow-hidden"
          >
            {(['day', 'week', 'month'] as CalendarView[]).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => {
                  setView(v);
                }}
                aria-pressed={view === v}
                className={[
                  'px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
                  view === v
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50',
                ].join(' ')}
              >
                {VIEW_LABELS[v]}
              </button>
            ))}
          </div>

          {/* Date navigation */}
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={handlePrev}
              aria-label="Periodo anterior"
            >
              &lsaquo;
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleToday}
              aria-label="Ir a hoy"
            >
              Hoy
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleNext}
              aria-label="Periodo siguiente"
            >
              &rsaquo;
            </Button>
            <span className="min-w-[160px] text-center text-sm font-medium text-gray-700 capitalize">
              {formatDateLabel(view, view === 'week' ? weekStart : currentDate)}
            </span>
          </div>
        </div>
      )}

      {/* Empty state — no planning run yet */}
      {!isLoading && blocks.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 py-16 text-center">
          <div
            className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100"
            aria-hidden="true"
          >
            <svg
              className="h-6 w-6 text-gray-400"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 9v7.5m-9-6h.008v.008H12V9z"
              />
            </svg>
          </div>
          <p className="text-sm text-gray-500 max-w-xs">
            No hay bloques planificados. Usa el boton &ldquo;Generar plan&rdquo; para que el
            motor de planificacion organice tus tareas.
          </p>
        </div>
      )}

      {/* Calendar view */}
      {!isLoading && blocks.length > 0 && (
        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm">
          {view === 'day' && (
            <DayView date={currentDate} blocks={blocks} conflicts={conflicts} />
          )}
          {view === 'week' && (
            <WeekView weekStart={weekStart} blocks={blocks} conflicts={conflicts} />
          )}
          {view === 'month' && (
            <MonthView
              month={currentDate}
              blocks={blocks}
              conflicts={conflicts}
              onDayClick={(day) => {
                setCurrentDate(day);
                setView('day');
              }}
            />
          )}
        </div>
      )}

      {/* Rejected tasks panel */}
      {!isLoading && rejectedTasks.length > 0 && (
        <RejectedTasks rejectedTasks={rejectedTasks} />
      )}
    </div>
  );
}
