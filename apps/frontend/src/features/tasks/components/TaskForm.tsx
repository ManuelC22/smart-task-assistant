import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@shared/components/ui/Button';
import { Input } from '@shared/components/ui/Input';
import type { Task, TaskCategory, TaskPriority, FlexibilityLevel } from '@shared/types/domain';
import {
  CATEGORY_LABELS,
  PRIORITY_LABELS,
  FLEXIBILITY_LABELS,
} from '@shared/types/domain';
import type { CreateTaskDto } from '../api/tasks.api';

// ── Validation schema ─────────────────────────────────────────────────────────

const taskSchema = z.object({
  title: z.string().min(1, 'El titulo es requerido').max(200, 'Maximo 200 caracteres'),
  description: z.string().max(1000, 'Maximo 1000 caracteres').optional(),
  category: z.enum(['work', 'personal', 'health', 'social', 'leisure'], {
    error: () => 'Selecciona una categoria',
  }),
  priority: z.enum(['low', 'medium', 'high', 'critical'], {
    error: () => 'Selecciona una prioridad',
  }),
  estimatedDuration: z
    .number({ error: 'Ingresa la duracion en minutos' })
    .min(15, 'Minimo 15 minutos')
    .max(480, 'Maximo 480 minutos (8 horas)'),
  deadline: z
    .string()
    .optional()
    .refine((val) => {
      if (!val) return true;
      return new Date(val) > new Date();
    }, 'El deadline debe ser una fecha futura'),
  flexibility: z.enum(['fixed', 'flexible', 'very_flexible'], {
    error: () => 'Selecciona la flexibilidad',
  }),
  preferredWindow: z.string().max(100).optional(),
  recurrence: z.string().max(100).optional(),
});

type TaskFormValues = z.infer<typeof taskSchema>;

// ── Props ─────────────────────────────────────────────────────────────────────

interface TaskFormProps {
  defaultValues?: Partial<Task>;
  onSubmit: (dto: CreateTaskDto) => void;
  onCancel: () => void;
  isSubmitting: boolean;
  submitLabel?: string;
}

// ── Component ─────────────────────────────────────────────────────────────────

export function TaskForm({
  defaultValues,
  onSubmit,
  onCancel,
  isSubmitting,
  submitLabel = 'Guardar tarea',
}: TaskFormProps): React.JSX.Element {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: defaultValues?.title ?? '',
      description: defaultValues?.description ?? '',
      category: defaultValues?.category ?? 'personal',
      priority: defaultValues?.priority ?? 'medium',
      estimatedDuration: defaultValues?.estimatedDuration ?? 30,
      deadline: defaultValues?.deadline
        ? defaultValues.deadline.slice(0, 10)
        : undefined,
      flexibility: defaultValues?.flexibility ?? 'flexible',
      preferredWindow: defaultValues?.preferredWindow ?? '',
      recurrence: defaultValues?.recurrence ?? '',
    },
  });

  const handleFormSubmit = (values: TaskFormValues): void => {
    const dto: CreateTaskDto = {
      title: values.title,
      category: values.category,
      priority: values.priority,
      estimatedDuration: values.estimatedDuration,
      flexibility: values.flexibility,
    };
    if (values.description) dto.description = values.description;
    if (values.deadline) dto.deadline = values.deadline;
    if (values.preferredWindow) dto.preferredWindow = values.preferredWindow;
    if (values.recurrence) dto.recurrence = values.recurrence;
    onSubmit(dto);
  };

  const categoryOptions: TaskCategory[] = ['work', 'personal', 'health', 'social', 'leisure'];
  const priorityOptions: TaskPriority[] = ['low', 'medium', 'high', 'critical'];
  const flexibilityOptions: FlexibilityLevel[] = ['fixed', 'flexible', 'very_flexible'];

  return (
    <form
      onSubmit={(e) => { void handleSubmit(handleFormSubmit)(e); }}
      className="flex flex-col gap-4"
      noValidate
    >
      <Input
        label="Titulo"
        required
        {...register('title')}
        error={errors.title?.message}
        placeholder="Nombre de la tarea"
      />

      <div className="flex flex-col gap-1">
        <label htmlFor="task-description" className="text-sm font-medium text-gray-700">
          Descripcion
        </label>
        <textarea
          id="task-description"
          {...register('description')}
          rows={2}
          placeholder="Descripcion opcional"
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
        />
        {errors.description && (
          <p role="alert" className="text-xs text-red-600">{errors.description.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="task-category" className="text-sm font-medium text-gray-700">
            Categoria <span aria-hidden="true" className="ml-1 text-red-500">*</span>
          </label>
          <select
            id="task-category"
            {...register('category')}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>{CATEGORY_LABELS[cat]}</option>
            ))}
          </select>
          {errors.category && (
            <p role="alert" className="text-xs text-red-600">{errors.category.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="task-priority" className="text-sm font-medium text-gray-700">
            Prioridad <span aria-hidden="true" className="ml-1 text-red-500">*</span>
          </label>
          <select
            id="task-priority"
            {...register('priority')}
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {priorityOptions.map((p) => (
              <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>
            ))}
          </select>
          {errors.priority && (
            <p role="alert" className="text-xs text-red-600">{errors.priority.message}</p>
          )}
        </div>
      </div>

      <Input
        label="Duracion estimada (minutos)"
        type="number"
        required
        min={15}
        max={480}
        {...register('estimatedDuration', { valueAsNumber: true })}
        error={errors.estimatedDuration?.message}
        placeholder="30"
      />

      <Input
        label="Deadline (opcional)"
        type="date"
        {...register('deadline')}
        error={errors.deadline?.message}
      />

      <div className="flex flex-col gap-1">
        <label htmlFor="task-flexibility" className="text-sm font-medium text-gray-700">
          Flexibilidad <span aria-hidden="true" className="ml-1 text-red-500">*</span>
        </label>
        <select
          id="task-flexibility"
          {...register('flexibility')}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {flexibilityOptions.map((f) => (
            <option key={f} value={f}>{FLEXIBILITY_LABELS[f]}</option>
          ))}
        </select>
        {errors.flexibility && (
          <p role="alert" className="text-xs text-red-600">{errors.flexibility.message}</p>
        )}
      </div>

      <Input
        label="Ventana preferida (opcional)"
        {...register('preferredWindow')}
        error={errors.preferredWindow?.message}
        placeholder="Ej: manana, tarde, noche"
      />

      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancelar
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
