import React, { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from '@tanstack/react-router';
import {
  availabilitySchema,
  type AvailabilityFormValues,
} from '@shared/validation/onboarding.schemas';
import { updateAvailability } from '../api/onboarding.api';
import type { DayOfWeek } from '@shared/types/domain';
import { Button } from '@shared/components/ui/Button';
import { Alert } from '@shared/components/ui/Alert';

const DAY_LABELS: Record<DayOfWeek, string> = {
  monday: 'Lunes',
  tuesday: 'Martes',
  wednesday: 'Miércoles',
  thursday: 'Jueves',
  friday: 'Viernes',
  saturday: 'Sábado',
  sunday: 'Domingo',
};

const DAY_OPTIONS = Object.entries(DAY_LABELS) as [DayOfWeek, string][];

const DEFAULT_WINDOW = {
  dayOfWeek: 'monday' as DayOfWeek,
  startTime: '09:00',
  endTime: '17:00',
};

export function AvailabilityForm(): React.JSX.Element {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AvailabilityFormValues>({
    resolver: zodResolver(availabilitySchema),
    defaultValues: { windows: [DEFAULT_WINDOW] },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'windows' });

  const onSubmit = async (values: AvailabilityFormValues): Promise<void> => {
    setServerError(null);
    try {
      await updateAvailability({ windows: values.windows });
      void router.navigate({ to: '/onboarding/life-balance' });
    } catch {
      setServerError('No se pudo guardar la disponibilidad. Intenta de nuevo.');
    }
  };

  return (
    <form
      onSubmit={(e) => { void handleSubmit(onSubmit)(e); }}
      noValidate
      aria-label="Configuración de disponibilidad"
      className="flex flex-col gap-6"
    >
      <div>
        <h3 className="text-lg font-semibold text-gray-900">¿Cuándo estás disponible?</h3>
        <p className="mt-1 text-sm text-gray-500">
          Define los bloques de tiempo en que puedes trabajar en tus tareas.
        </p>
      </div>

      {serverError && <Alert variant="error">{serverError}</Alert>}

      <div className="flex flex-col gap-4">
        {fields.map((field, index) => {
          const windowErrors = errors.windows?.[index];
          return (
            <div
              key={field.id}
              className="rounded-xl border border-gray-200 p-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4"
            >
              {/* Day selector */}
              <div className="flex flex-col gap-1 sm:w-40">
                <label
                  htmlFor={`windows-${String(index)}-dayOfWeek`}
                  className="text-sm font-medium text-gray-700"
                >
                  Día
                </label>
                <select
                  id={`windows-${String(index)}-dayOfWeek`}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
                  {...register(`windows.${index}.dayOfWeek`)}
                >
                  {DAY_OPTIONS.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Start time */}
              <div className="flex flex-col gap-1">
                <label
                  htmlFor={`windows-${String(index)}-startTime`}
                  className="text-sm font-medium text-gray-700"
                >
                  Inicio
                </label>
                <input
                  id={`windows-${String(index)}-startTime`}
                  type="time"
                  aria-describedby={windowErrors?.startTime ? `start-err-${String(index)}` : undefined}
                  aria-invalid={windowErrors?.startTime ? true : undefined}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
                  {...register(`windows.${index}.startTime`)}
                />
                {windowErrors?.startTime && (
                  <p id={`start-err-${String(index)}`} role="alert" className="text-xs text-red-600">
                    {windowErrors.startTime.message}
                  </p>
                )}
              </div>

              {/* End time */}
              <div className="flex flex-col gap-1">
                <label
                  htmlFor={`windows-${String(index)}-endTime`}
                  className="text-sm font-medium text-gray-700"
                >
                  Fin
                </label>
                <input
                  id={`windows-${String(index)}-endTime`}
                  type="time"
                  aria-describedby={windowErrors?.endTime ? `end-err-${String(index)}` : undefined}
                  aria-invalid={windowErrors?.endTime ? true : undefined}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
                  {...register(`windows.${index}.endTime`)}
                />
                {windowErrors?.endTime && (
                  <p id={`end-err-${String(index)}`} role="alert" className="text-xs text-red-600">
                    {windowErrors.endTime.message}
                  </p>
                )}
              </div>

              {/* Remove button */}
              {fields.length > 1 && (
                <button
                  type="button"
                  onClick={() => { remove(index); }}
                  aria-label={`Eliminar ventana ${String(index + 1)}`}
                  className="self-end rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 sm:mb-0.5"
                >
                  <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          );
        })}

        {errors.windows?.root && (
          <p role="alert" className="text-xs text-red-600">
            {errors.windows.root.message}
          </p>
        )}
      </div>

      <Button
        type="button"
        variant="secondary"
        onClick={() => { append(DEFAULT_WINDOW); }}
        aria-label="Agregar ventana de disponibilidad"
      >
        + Agregar ventana
      </Button>

      <Button type="submit" fullWidth isLoading={isSubmitting}>
        Continuar
      </Button>
    </form>
  );
}
