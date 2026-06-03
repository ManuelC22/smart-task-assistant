import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from '@tanstack/react-router';
import {
  scheduleProfileSchema,
  type ScheduleProfileFormValues,
} from '@shared/validation/onboarding.schemas';
import { updateScheduleProfile } from '../api/onboarding.api';
import { Button } from '@shared/components/ui/Button';
import { Alert } from '@shared/components/ui/Alert';

interface ScheduleOption {
  value: ScheduleProfileFormValues['scheduleType'];
  label: string;
  description: string;
}

const SCHEDULE_OPTIONS: ScheduleOption[] = [
  {
    value: 'weekday_9h',
    label: 'Horario laboral estándar',
    description: 'Lunes a viernes, aproximadamente 9 horas diarias.',
  },
  {
    value: 'monday_saturday_7h_8h',
    label: 'Lunes a sábado extendido',
    description: 'Lunes a viernes 8 horas, sábado 7 horas.',
  },
  {
    value: 'independent_flexible',
    label: 'Independiente / flexible',
    description: 'Sin horario fijo — configuras la disponibilidad libremente.',
  },
];

export function ScheduleProfileForm(): React.JSX.Element {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ScheduleProfileFormValues>({
    resolver: zodResolver(scheduleProfileSchema),
  });

  const onSubmit = async (values: ScheduleProfileFormValues): Promise<void> => {
    setServerError(null);
    try {
      await updateScheduleProfile({ scheduleType: values.scheduleType });
      void router.navigate({ to: '/onboarding/availability' });
    } catch {
      setServerError('No se pudo guardar el perfil de horario. Intenta de nuevo.');
    }
  };

  return (
    <form
      onSubmit={(e) => void handleSubmit(onSubmit)(e)}
      noValidate
      aria-label="Configuración de perfil de horario"
      className="flex flex-col gap-6"
    >
      <div>
        <h3 className="text-lg font-semibold text-gray-900">¿Cuál es tu tipo de horario?</h3>
        <p className="mt-1 text-sm text-gray-500">
          Esto ayuda a planificar tareas en tus horas disponibles.
        </p>
      </div>

      {serverError && <Alert variant="error">{serverError}</Alert>}

      <fieldset className="flex flex-col gap-3">
        <legend className="sr-only">Tipo de horario</legend>
        {SCHEDULE_OPTIONS.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer items-start gap-3 rounded-xl border border-gray-200 p-4 transition-colors hover:border-blue-400 has-[:checked]:border-blue-600 has-[:checked]:bg-blue-50"
          >
            <input
              type="radio"
              value={option.value}
              className="mt-0.5 h-4 w-4 accent-blue-600"
              {...register('scheduleType')}
            />
            <span className="flex flex-col gap-0.5">
              <span className="text-sm font-medium text-gray-900">{option.label}</span>
              <span className="text-xs text-gray-500">{option.description}</span>
            </span>
          </label>
        ))}
      </fieldset>

      {errors.scheduleType && (
        <p role="alert" className="text-xs text-red-600">
          {errors.scheduleType.message}
        </p>
      )}

      <Button type="submit" fullWidth isLoading={isSubmitting} className="mt-2">
        Continuar
      </Button>
    </form>
  );
}
