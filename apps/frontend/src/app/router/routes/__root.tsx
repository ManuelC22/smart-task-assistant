import React from 'react';
import { createRootRoute, Outlet } from '@tanstack/react-router';
import { AppProviders } from '@app/providers/AppProviders';
import { GlobalErrorBoundary } from '@app/error-boundaries/GlobalErrorBoundary';

export const Route = createRootRoute({
  component: RootComponent,
  errorComponent: () => (
    <div
      style={{
        padding: '2rem',
        textAlign: 'center',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <h1>Error al cargar la página</h1>
      <p>No se pudo cargar el contenido solicitado.</p>
      <button
        onClick={() => {
          window.location.href = '/';
        }}
        style={{
          padding: '0.5rem 1rem',
          backgroundColor: '#3b82f6',
          color: 'white',
          border: 'none',
          borderRadius: '0.375rem',
          cursor: 'pointer',
        }}
      >
        Volver al inicio
      </button>
    </div>
  ),
});

function RootComponent(): React.JSX.Element {
  return (
    <AppProviders>
      <GlobalErrorBoundary>
        <Outlet />
      </GlobalErrorBoundary>
    </AppProviders>
  );
}
