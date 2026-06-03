import React, { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { useTasks, useCreateTask, useUpdateTask, useCompleteTask, usePostponeTask, useCancelTask, useDeleteTask } from '@features/tasks/hooks/useTasks';
import { TaskCard } from '@features/tasks/components/TaskCard';
import { TaskForm } from '@features/tasks/components/TaskForm';
import { Button } from '@shared/components/ui/Button';
import type { Task, TaskCategory, TaskStatus } from '@shared/types/domain';
import { CATEGORY_LABELS, STATUS_LABELS } from '@shared/types/domain';
import type { CreateTaskDto } from '@features/tasks/api/tasks.api';

export const Route = createFileRoute('/_authenticated/tasks')({
  component: TasksPage,
});

type ModalState =
  | { mode: 'closed' }
  | { mode: 'create' }
  | { mode: 'edit'; task: Task };

const CATEGORY_FILTER_OPTIONS: { value: TaskCategory | 'all'; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'work', label: CATEGORY_LABELS.work },
  { value: 'personal', label: CATEGORY_LABELS.personal },
  { value: 'health', label: CATEGORY_LABELS.health },
  { value: 'social', label: CATEGORY_LABELS.social },
  { value: 'leisure', label: CATEGORY_LABELS.leisure },
];

const STATUS_FILTER_OPTIONS: { value: TaskStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'pending', label: STATUS_LABELS.pending },
  { value: 'scheduled', label: STATUS_LABELS.scheduled },
  { value: 'completed', label: STATUS_LABELS.completed },
  { value: 'postponed', label: STATUS_LABELS.postponed },
  { value: 'cancelled', label: STATUS_LABELS.cancelled },
];

function TasksPage(): React.JSX.Element {
  const [modal, setModal] = useState<ModalState>({ mode: 'closed' });
  const [categoryFilter, setCategoryFilter] = useState<TaskCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('pending');

  const filters = {
    ...(categoryFilter !== 'all' ? { category: categoryFilter } : {}),
    ...(statusFilter !== 'all' ? { status: statusFilter } : {}),
  };

  const { data: tasks, isLoading, isError } = useTasks(filters);
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const completeTask = useCompleteTask();
  const postponeTask = usePostponeTask();
  const cancelTask = useCancelTask();
  const deleteTask = useDeleteTask();

  const handleSubmit = (dto: CreateTaskDto): void => {
    if (modal.mode === 'create') {
      createTask.mutate(dto, {
        onSuccess: () => { setModal({ mode: 'closed' }); },
      });
    } else if (modal.mode === 'edit') {
      updateTask.mutate(
        { id: modal.task.id, dto },
        { onSuccess: () => { setModal({ mode: 'closed' }); } },
      );
    }
  };

  const isSubmitting =
    (modal.mode === 'create' && createTask.isPending) ||
    (modal.mode === 'edit' && updateTask.isPending);

  const mutationError =
    modal.mode === 'create' ? createTask.error :
    modal.mode === 'edit' ? updateTask.error : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Tareas</h1>
        <Button
          onClick={() => { setModal({ mode: 'create' }); }}
          aria-label="Crear nueva tarea"
        >
          Nueva tarea
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="filter-category" className="text-xs font-medium text-gray-500">
            Categoria
          </label>
          <select
            id="filter-category"
            value={categoryFilter}
            onChange={(e) => { setCategoryFilter(e.target.value as TaskCategory | 'all'); }}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {CATEGORY_FILTER_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="filter-status" className="text-xs font-medium text-gray-500">
            Estado
          </label>
          <select
            id="filter-status"
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value as TaskStatus | 'all'); }}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {STATUS_FILTER_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Task list */}
      {isLoading && (
        <div className="flex justify-center py-12" role="status" aria-label="Cargando tareas">
          <span className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        </div>
      )}

      {isError && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          No se pudieron cargar las tareas. Por favor intenta mas tarde.
        </div>
      )}

      {!isLoading && !isError && tasks?.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center mb-4" aria-hidden="true">
            <svg className="h-6 w-6 text-gray-400" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <p className="text-sm text-gray-500">No hay tareas con los filtros seleccionados.</p>
          <Button
            variant="ghost"
            size="sm"
            className="mt-3"
            onClick={() => { setModal({ mode: 'create' }); }}
          >
            Crear primera tarea
          </Button>
        </div>
      )}

      {!isLoading && tasks && tasks.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" role="list" aria-label="Lista de tareas">
          {tasks.map((task) => (
            <li key={task.id}>
              <TaskCard
                task={task}
                onEdit={(t) => { setModal({ mode: 'edit', task: t }); }}
                onComplete={(id) => { completeTask.mutate(id); }}
                onPostpone={(id) => { postponeTask.mutate(id); }}
                onCancel={(id) => { cancelTask.mutate(id); }}
                onDelete={(id) => { deleteTask.mutate(id); }}
              />
            </li>
          ))}
        </ul>
      )}

      {/* Create/Edit modal */}
      {modal.mode !== 'closed' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={modal.mode === 'create' ? 'Crear tarea' : 'Editar tarea'}
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 pt-16"
        >
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <h2 className="mb-4 text-lg font-bold text-gray-900">
              {modal.mode === 'create' ? 'Nueva tarea' : 'Editar tarea'}
            </h2>

            {mutationError && (
              <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                No se pudo guardar la tarea. Verifica los datos e intenta nuevamente.
              </div>
            )}

            <TaskForm
              defaultValues={modal.mode === 'edit' ? modal.task : undefined}
              onSubmit={handleSubmit}
              onCancel={() => { setModal({ mode: 'closed' }); }}
              isSubmitting={isSubmitting}
              submitLabel={modal.mode === 'create' ? 'Crear tarea' : 'Guardar cambios'}
            />
          </div>
        </div>
      )}
    </div>
  );
}
