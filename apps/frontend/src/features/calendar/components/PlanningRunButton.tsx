import React from 'react';
import { Button } from '@shared/components/ui/Button';
import { useTriggerPlanningRun } from '../hooks/usePlanningRuns';

interface PlanningRunButtonProps {
  onSuccess?: () => void;
}

export function PlanningRunButton({ onSuccess }: PlanningRunButtonProps): React.JSX.Element {
  const { mutate, isPending, isError, error } = useTriggerPlanningRun();

  const handleRun = (): void => {
    mutate(undefined, {
      onSuccess: () => {
        onSuccess?.();
      },
    });
  };

  return (
    <div className="flex flex-col items-start gap-2">
      <Button
        onClick={handleRun}
        isLoading={isPending}
        disabled={isPending}
        aria-label="Generar plan de tareas"
      >
        {isPending ? 'Generando plan...' : 'Generar plan'}
      </Button>

      {isError && (
        <p role="alert" className="text-xs text-red-600">
          No se pudo generar el plan. Intenta nuevamente.
          {/* Note: error details not surfaced to avoid leaking internal information */}
          {error instanceof Error && error.message ? '' : ''}
        </p>
      )}
    </div>
  );
}
