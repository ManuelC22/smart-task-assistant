import React from 'react';
import * as Sentry from '@sentry/react';
import { useNavigate } from '@tanstack/react-router';

interface GlobalErrorBoundaryProps {
  children: React.ReactNode;
}

function ErrorFallback(): React.JSX.Element {
  const navigate = useNavigate();

  const handleReload = (): void => {
    window.location.reload();
  };

  const handleReport = (): void => {
    Sentry.showReportDialog();
  };

  const handleHome = (): void => {
    void navigate({ to: '/' });
  };

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        padding: '2rem',
        textAlign: 'center',
        backgroundColor: '#f9fafb',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, sans-serif',
      }}
    >
      <div
        style={{
          maxWidth: '500px',
          padding: '2rem',
          backgroundColor: 'white',
          borderRadius: '0.5rem',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        }}
      >
        <h1 style={{ marginTop: 0, color: '#1f2937', fontSize: '1.875rem' }}>
          Algo salió mal
        </h1>
        <p style={{ color: '#6b7280', fontSize: '1rem', marginBottom: '1.5rem' }}>
          Lo sentimos, algo inesperado ocurrió. Nuestro equipo ha sido notificado.
        </p>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
          }}
        >
          <button
            onClick={handleReload}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#3b82f6',
              color: 'white',
              border: 'none',
              borderRadius: '0.375rem',
              fontSize: '1rem',
              cursor: 'pointer',
              fontWeight: '500',
            }}
          >
            Recargar página
          </button>
          <button
            onClick={handleHome}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#e5e7eb',
              color: '#374151',
              border: 'none',
              borderRadius: '0.375rem',
              fontSize: '1rem',
              cursor: 'pointer',
              fontWeight: '500',
            }}
          >
            Ir al inicio
          </button>
          <button
            onClick={handleReport}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundColor: '#f3f4f6',
              color: '#6b7280',
              border: '1px solid #d1d5db',
              borderRadius: '0.375rem',
              fontSize: '0.875rem',
              cursor: 'pointer',
            }}
          >
            Reportar este error
          </button>
        </div>
      </div>
    </div>
  );
}

export function GlobalErrorBoundary({ children }: GlobalErrorBoundaryProps): React.JSX.Element {
  return (
    <Sentry.ErrorBoundary
      fallback={<ErrorFallback />}
      beforeCapture={(scope) => {
        scope.setContext('error_boundary', {
          type: 'global',
          timestamp: new Date().toISOString(),
        });
      }}
    >
      {children}
    </Sentry.ErrorBoundary>
  );
}
