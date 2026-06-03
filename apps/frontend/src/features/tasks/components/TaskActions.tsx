import React, { useState } from 'react';
import { Button } from '@shared/components/ui/Button';

interface ConfirmDialogProps {
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
  confirmLabel?: string;
  confirmVariant?: 'primary' | 'danger';
}

function ConfirmDialog({
  message,
  onConfirm,
  onCancel,
  isLoading = false,
  confirmLabel = 'Confirmar',
  confirmVariant = 'danger',
}: ConfirmDialogProps): React.JSX.Element {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Confirmacion"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
    >
      <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
        <p className="text-sm text-gray-700">{message}</p>
        <div className="mt-4 flex justify-end gap-3">
          <Button variant="secondary" size="sm" onClick={onCancel} disabled={isLoading}>
            No, volver
          </Button>
          <Button variant={confirmVariant} size="sm" onClick={onConfirm} isLoading={isLoading}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ── Task inline action buttons with confirmation for destructive actions ───────

type PendingAction = 'cancel' | 'delete' | null;

interface TaskActionsProps {
  taskId: string;
  taskTitle: string;
  isActionable: boolean; // pending or scheduled
  onComplete: (id: string) => void;
  onPostpone: (id: string) => void;
  onCancel: (id: string) => void;
  onDelete: (id: string) => void;
  isCompletePending?: boolean;
  isPostponePending?: boolean;
  isCancelPending?: boolean;
  isDeletePending?: boolean;
}

export function TaskActions({
  taskId,
  taskTitle,
  isActionable,
  onComplete,
  onPostpone,
  onCancel,
  onDelete,
  isCompletePending = false,
  isPostponePending = false,
  isCancelPending = false,
  isDeletePending = false,
}: TaskActionsProps): React.JSX.Element {
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);

  const handleConfirm = (): void => {
    if (pendingAction === 'cancel') onCancel(taskId);
    if (pendingAction === 'delete') onDelete(taskId);
    setPendingAction(null);
  };

  const confirmMessages: Record<NonNullable<PendingAction>, string> = {
    cancel: `Cancelar la tarea "${taskTitle}"? Esta accion no se puede deshacer.`,
    delete: `Eliminar permanentemente la tarea "${taskTitle}"?`,
  };

  return (
    <>
      <div
        className="flex flex-wrap items-center gap-2"
        role="group"
        aria-label={`Acciones para la tarea ${taskTitle}`}
      >
        {isActionable && (
          <>
            <Button
              size="sm"
              variant="primary"
              onClick={() => { onComplete(taskId); }}
              isLoading={isCompletePending}
              aria-label="Marcar como completada"
            >
              Completar
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => { onPostpone(taskId); }}
              isLoading={isPostponePending}
              aria-label="Posponer tarea"
            >
              Posponer
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => { setPendingAction('cancel'); }}
              aria-label="Cancelar tarea"
            >
              Cancelar
            </Button>
          </>
        )}
        <Button
          size="sm"
          variant="ghost"
          onClick={() => { setPendingAction('delete'); }}
          isLoading={isDeletePending}
          aria-label="Eliminar tarea"
          className="text-red-500 hover:text-red-700"
        >
          Eliminar
        </Button>
      </div>

      {pendingAction && (
        <ConfirmDialog
          message={confirmMessages[pendingAction]}
          confirmLabel={pendingAction === 'delete' ? 'Eliminar' : 'Cancelar tarea'}
          confirmVariant="danger"
          isLoading={pendingAction === 'cancel' ? isCancelPending : isDeletePending}
          onConfirm={handleConfirm}
          onCancel={() => { setPendingAction(null); }}
        />
      )}
    </>
  );
}
