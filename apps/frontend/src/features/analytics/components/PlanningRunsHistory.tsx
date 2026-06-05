import React, { useState } from 'react';
import type { PlanningRunHistoryItem, PlanningRunStatus } from '@shared/types/domain';
import { usePlanningRuns } from '../hooks/usePlanningRuns';

// ── Status badge ──────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<
  PlanningRunStatus,
  { label: string; classes: string; iconPath: string; iconLabel: string }
> = {
  success: {
    label: 'Exitoso',
    classes: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    // Checkmark icon — non-color indicator
    iconPath: 'M9 12l2 2 4-4',
    iconLabel: 'Exitoso',
  },
  partial: {
    label: 'Parcial',
    classes: 'bg-amber-100 text-amber-800 border-amber-200',
    // Warning triangle icon — non-color indicator
    iconPath: 'M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z',
    iconLabel: 'Parcial',
  },
  failed: {
    label: 'Fallido',
    classes: 'bg-red-100 text-red-800 border-red-200',
    // X icon — non-color indicator
    iconPath: 'M6 18L18 6M6 6l12 12',
    iconLabel: 'Fallido',
  },
};

function StatusBadge({ status }: { status: PlanningRunStatus }): React.JSX.Element {
  const config = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${config.classes}`}
      aria-label={`Estado: ${config.label}`}
    >
      <svg
        aria-hidden="true"
        className="h-3.5 w-3.5"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d={config.iconPath} />
      </svg>
      {config.label}
    </span>
  );
}

// ── Date formatter (no external library) ─────────────────────────────────────

function formatDatetime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

// ── Row ───────────────────────────────────────────────────────────────────────

function PlanningRunRow({ run }: { run: PlanningRunHistoryItem }): React.JSX.Element {
  return (
    <tr className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
      <td className="py-3 pr-4 text-sm text-gray-500 whitespace-nowrap">
        {formatDatetime(run.createdAt)}
      </td>
      <td className="py-3 pr-4">
        <StatusBadge status={run.status} />
      </td>
      <td
        className="py-3 pr-4 text-sm text-right text-gray-800 tabular-nums"
        aria-label={`${run.scheduledBlocksCount.toString()} bloques programados`}
      >
        {run.scheduledBlocksCount}
      </td>
      <td
        className={`py-3 pr-4 text-sm text-right tabular-nums font-medium ${
          run.rejectedTasksCount > 0 ? 'text-red-600' : 'text-gray-400'
        }`}
        aria-label={`${run.rejectedTasksCount.toString()} tareas rechazadas`}
      >
        {run.rejectedTasksCount}
      </td>
      <td
        className={`py-3 text-sm text-right tabular-nums font-medium ${
          run.conflictsCount > 0 ? 'text-amber-600' : 'text-gray-400'
        }`}
        aria-label={`${run.conflictsCount.toString()} conflictos`}
      >
        {run.conflictsCount}
      </td>
    </tr>
  );
}

// ── Pagination controls ───────────────────────────────────────────────────────

interface PaginationProps {
  page: number;
  total: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

function Pagination({ page, total, pageSize, onPageChange }: PaginationProps): React.JSX.Element {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const hasPrev = page > 1;
  const hasNext = page < totalPages;

  return (
    <nav
      className="flex items-center justify-between pt-3"
      aria-label="Paginacion del historial de planificaciones"
    >
      <p className="text-xs text-gray-500">
        Pagina {page} de {totalPages} ({total} registros)
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => { onPageChange(page - 1); }}
          disabled={!hasPrev}
          aria-label="Pagina anterior"
          className="rounded-md border border-gray-300 px-3 py-1 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          Anterior
        </button>
        <button
          type="button"
          onClick={() => { onPageChange(page + 1); }}
          disabled={!hasNext}
          aria-label="Pagina siguiente"
          className="rounded-md border border-gray-300 px-3 py-1 text-xs font-medium text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          Siguiente
        </button>
      </div>
    </nav>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export function PlanningRunsHistory(): React.JSX.Element {
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;

  const { data, isLoading, isError } = usePlanningRuns({ page, pageSize: PAGE_SIZE });

  if (isLoading) {
    return (
      <div
        className="flex items-center justify-center py-12"
        role="status"
        aria-label="Cargando historial de planificaciones"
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
        No se pudo cargar el historial de planificaciones. Intenta mas tarde.
      </div>
    );
  }

  if (!data || data.items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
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
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
        </div>
        <p className="text-sm text-gray-500">No hay planificaciones registradas todavia.</p>
      </div>
    );
  }

  return (
    <section aria-labelledby="planning-runs-heading" className="space-y-3">
      <h3 id="planning-runs-heading" className="text-sm font-semibold text-gray-700">
        Historial de planificaciones
      </h3>

      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table
          className="w-full min-w-[560px] border-collapse text-sm"
          aria-label="Historial de ejecuciones de planificacion"
        >
          <thead className="bg-gray-50">
            <tr className="border-b border-gray-200">
              <th scope="col" className="py-2.5 pr-4 pl-4 text-left text-xs font-semibold text-gray-600">
                Fecha
              </th>
              <th scope="col" className="py-2.5 pr-4 text-left text-xs font-semibold text-gray-600">
                Estado
              </th>
              <th scope="col" className="py-2.5 pr-4 text-right text-xs font-semibold text-gray-600">
                Bloques
              </th>
              <th scope="col" className="py-2.5 pr-4 text-right text-xs font-semibold text-red-600">
                Rechazadas
              </th>
              <th scope="col" className="py-2.5 pr-4 text-right text-xs font-semibold text-amber-600">
                Conflictos
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {data.items.map((run) => (
              <PlanningRunRow key={run.id} run={run} />
            ))}
          </tbody>
        </table>
      </div>

      <Pagination
        page={data.page}
        total={data.total}
        pageSize={data.pageSize}
        onPageChange={setPage}
      />
    </section>
  );
}
