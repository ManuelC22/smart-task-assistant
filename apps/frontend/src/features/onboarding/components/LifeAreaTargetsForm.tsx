import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from '@tanstack/react-router';
import {
  lifeAreaTargetsSchema,
  type LifeAreaTargetsFormValues,
} from '@shared/validation/onboarding.schemas';
import { updateLifeAreaTargets } from '../api/onboarding.api';
import { Button } from '@shared/components/ui/Button';
import { Alert } from '@shared/components/ui/Alert';

interface AreaConfig {
  key: keyof LifeAreaTargetsFormValues;
  label: string;
  icon: string;
}

const AREAS: AreaConfig[] = [
  { key: 'work', label: 'Trabajo', icon: '💼' },
  { key: 'personal', label: 'Personal', icon: '🌱' },
  { key: 'health', label: 'Salud', icon: '❤️' },
  { key: 'social', label: 'Social', icon: '👥' },
  { key: 'leisure', label: 'Ocio', icon: '🎨' },
];

export function LifeAreaTargetsForm(): React.JSX.Element {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<LifeAreaTargetsFormValues>({
    resolver: zodResolver(lifeAreaTargetsSchema),
    defaultValues: { work: 40, personal: 20, health: 20, social: 10, leisure: 10 },
  });

  const values = watch();
  const total = values.work + values.personal + values.health + values.social + values.leisure;
  const totalValid = total === 100;

  const onSubmit = async (data: LifeAreaTargetsFormValues): Promise<void> => {
    setServerError(null);
    try {
      await updateLifeAreaTargets(data);
      void router.navigate({ to: '/' });
    } catch {
      setServerError('No se pudo guardar los porcentajes. Intenta de nuevo.');
    }
  };

  return (
    <form
      onSubmit={(e) => { void handleSubmit(onSubmit)(e); }}
      noValidate
      aria-label="Configuración de balance de vida"
      className="flex flex-col gap-6"
    >
      <div>
        <h3 className="text-lg font-semibold text-gray-900">Balance de vida</h3>
        <p className="mt-1 text-sm text-gray-500">
          Define qué porcentaje de tu tiempo quieres dedicar a cada área. Debe sumar 100%.
        </p>
      </div>

      {serverError && <Alert variant="error">{serverError}</Alert>}

      <div className="flex flex-col gap-4">
        {AREAS.map((area) => (
          <div key={area.key} className="flex items-center gap-4">
            {/* Icon + label */}
            <div className="flex w-28 items-center gap-2 shrink-0">
              <span aria-hidden="true" className="text-xl">{area.icon}</span>
              <span className="text-sm font-medium text-gray-700">{area.label}</span>
            </div>

            {/* Range slider — visual only, number input is authoritative */}
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              aria-hidden="true"
              tabIndex={-1}
              value={values[area.key]}
              onChange={() => { /* controlled via number input */ }}
              className="flex-1 accent-blue-600"
            />

            {/* Number input */}
            <div className="flex items-center gap-1">
              <input
                type="number"
                id={`area-${area.key}`}
                min={0}
                max={100}
                aria-label={`Porcentaje de ${area.label}`}
                aria-describedby={errors[area.key] ? `area-err-${area.key}` : undefined}
                aria-invalid={errors[area.key] ? true : undefined}
                className="w-16 rounded-lg border border-gray-300 px-2 py-1 text-center text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                {...register(area.key, { valueAsNumber: true })}
              />
              <span aria-hidden="true" className="text-sm text-gray-500">%</span>
            </div>
          </div>
        ))}

        {/* Errors per field */}
        {AREAS.map((area) =>
          errors[area.key] ? (
            <p
              key={`err-${area.key}`}
              id={`area-err-${area.key}`}
              role="alert"
              className="text-xs text-red-600"
            >
              {area.label}: {errors[area.key]?.message}
            </p>
          ) : null,
        )}
      </div>

      {/* Running total indicator */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className={[
          'flex items-center justify-between rounded-lg px-4 py-3 text-sm font-medium',
          totalValid ? 'bg-green-50 text-green-700' : 'bg-yellow-50 text-yellow-700',
        ].join(' ')}
      >
        <span>Total</span>
        <span>{total}%</span>
      </div>

      {/* Zod cross-field error */}
      {errors.root && (
        <p role="alert" className="text-xs text-red-600">
          {errors.root.message}
        </p>
      )}

      <Button type="submit" fullWidth isLoading={isSubmitting} disabled={!totalValid}>
        Finalizar configuración
      </Button>
    </form>
  );
}
