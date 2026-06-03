import React, { useState } from 'react';
import { Button } from '@shared/components/ui/Button';
import {
  useGoogleCalendarStatus,
  useInitiateGoogleOAuth,
  useDisconnectGoogleCalendar,
  useSyncGoogleCalendar,
} from '../hooks/useGoogleCalendar';

// ── Helpers ────────────────────────────────────────────────────────────────────

function formatSyncTime(isoDate: string | null): string {
  if (!isoDate) return 'Nunca';
  return new Date(isoDate).toLocaleString('es-CO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Maps backend sync error codes to user-friendly messages without leaking
 * internal error details (security: avoid exposing error stacks or tokens).
 */
function getSyncErrorMessage(errorCode: string | null): string | null {
  if (!errorCode) return null;
  const messages: Record<string, string> = {
    token_expired: 'Tu sesion de Google ha expirado. Vuelve a conectar tu cuenta.',
    token_revoked: 'El acceso a Google Calendar fue revocado. Vuelve a conectar tu cuenta.',
    quota_exceeded: 'Se alcanzo el limite de sincronizaciones. Intenta mas tarde.',
    network_error: 'Error de red al sincronizar. Verifica tu conexion.',
  };
  return messages[errorCode] ?? 'Ocurrio un error al sincronizar. Intenta nuevamente.';
}

// ── Disconnect confirmation dialog ────────────────────────────────────────────

interface DisconnectDialogProps {
  onConfirm: () => void;
  onCancel: () => void;
  isLoading: boolean;
}

function DisconnectDialog({
  onConfirm,
  onCancel,
  isLoading,
}: DisconnectDialogProps): React.JSX.Element {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="disconnect-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
    >
      <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
        <h3
          id="disconnect-dialog-title"
          className="text-base font-semibold text-gray-900"
        >
          Desconectar Google Calendar
        </h3>
        <p className="mt-2 text-sm text-gray-600">
          Al desconectar, los eventos de Google Calendar ya no se importaran
          automaticamente. Tus tareas planificadas no se veran afectadas.
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={onCancel}
            disabled={isLoading}
          >
            Cancelar
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={onConfirm}
            isLoading={isLoading}
          >
            Desconectar
          </Button>
        </div>
      </div>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

/**
 * GoogleCalendarSettings — renders the connection status panel and controls
 * for linking/unlinking Google Calendar via backend OAuth.
 *
 * Security: OAuth flow is initiated through the backend which provides the
 * auth URL. No Google tokens are handled or stored on the frontend.
 */
export function GoogleCalendarSettings(): React.JSX.Element {
  const [showDisconnectDialog, setShowDisconnectDialog] = useState(false);

  const { data: status, isLoading, isError } = useGoogleCalendarStatus();
  const initiateOAuth = useInitiateGoogleOAuth();
  const disconnect = useDisconnectGoogleCalendar();
  const sync = useSyncGoogleCalendar();

  // ── Loading state ────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div
        className="flex items-center justify-center py-12"
        role="status"
        aria-label="Cargando estado de Google Calendar"
      >
        <span className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  // ── Error loading status ──────────────────────────────────────────────────────
  if (isError || !status) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
      >
        No se pudo verificar el estado de Google Calendar. Intenta mas tarde.
      </div>
    );
  }

  const syncErrorMessage = getSyncErrorMessage(status.syncError);

  // ── Connected state ──────────────────────────────────────────────────────────
  const ConnectedPanel = (
    <div className="space-y-4">
      {/* Connection badge */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span
            className="flex h-3 w-3 rounded-full bg-emerald-500"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-semibold text-gray-900">Conectado</p>
            {status.email && (
              <p className="text-xs text-gray-500" aria-label={`Cuenta Google: ${status.email}`}>
                {status.email}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => { sync.mutate(); }}
            isLoading={sync.isPending}
            disabled={sync.isPending}
            aria-label="Sincronizar eventos de Google Calendar ahora"
          >
            {sync.isPending ? 'Sincronizando...' : 'Sincronizar ahora'}
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => { setShowDisconnectDialog(true); }}
            aria-label="Desconectar Google Calendar"
            className="text-red-500 hover:text-red-700"
          >
            Desconectar
          </Button>
        </div>
      </div>

      {/* Last sync info */}
      <div className="rounded-lg border border-gray-100 bg-gray-50 px-4 py-3 text-sm">
        <p className="text-gray-600">
          <span className="font-medium">Ultima sincronizacion:</span>{' '}
          <span>{formatSyncTime(status.lastSyncAt)}</span>
        </p>
      </div>

      {/* Sync error */}
      {syncErrorMessage && (
        <div
          role="alert"
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
        >
          {syncErrorMessage}
        </div>
      )}

      {/* Sync mutation error */}
      {sync.isError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          No se pudo sincronizar con Google Calendar. Intenta nuevamente.
        </div>
      )}

      {/* Disconnect error */}
      {disconnect.isError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          No se pudo desconectar la cuenta. Intenta nuevamente.
        </div>
      )}
    </div>
  );

  // ── Disconnected state ───────────────────────────────────────────────────────
  const DisconnectedPanel = (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span
          className="flex h-3 w-3 rounded-full bg-gray-300"
          aria-hidden="true"
        />
        <p className="text-sm font-medium text-gray-600">No conectado</p>
      </div>

      <p className="text-sm text-gray-500 max-w-prose">
        Conecta tu cuenta de Google Calendar para que el planificador tenga en
        cuenta tus eventos ocupados al organizar tus tareas. La conexion se
        realiza de forma segura a traves del servidor.
      </p>

      {initiateOAuth.isError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          No se pudo iniciar la conexion con Google. Intenta nuevamente.
        </div>
      )}

      <Button
        onClick={() => { initiateOAuth.mutate(); }}
        isLoading={initiateOAuth.isPending}
        disabled={initiateOAuth.isPending}
        aria-label="Conectar cuenta de Google Calendar"
      >
        {initiateOAuth.isPending ? 'Redirigiendo...' : 'Conectar Google Calendar'}
      </Button>
    </div>
  );

  return (
    <section aria-labelledby="google-calendar-heading" className="space-y-4">
      {/* Section header */}
      <div className="flex items-center gap-3">
        {/* Google Calendar icon — SVG inline for CSP compatibility */}
        <svg
          aria-hidden="true"
          className="h-6 w-6 text-blue-500"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 9v7.5"
          />
        </svg>
        <h2
          id="google-calendar-heading"
          className="text-lg font-semibold text-gray-900"
        >
          Google Calendar
        </h2>
      </div>

      {/* Panel content — switches between connected/disconnected */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        {status.connected ? ConnectedPanel : DisconnectedPanel}
      </div>

      {/* Disconnect confirmation dialog */}
      {showDisconnectDialog && (
        <DisconnectDialog
          isLoading={disconnect.isPending}
          onConfirm={() => {
            disconnect.mutate(undefined, {
              onSuccess: () => { setShowDisconnectDialog(false); },
            });
          }}
          onCancel={() => { setShowDisconnectDialog(false); }}
        />
      )}
    </section>
  );
}
