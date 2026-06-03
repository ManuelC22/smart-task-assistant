import React from 'react';
import { createFileRoute, Navigate } from '@tanstack/react-router';
import { useAuthContext } from '@features/auth/hooks/useAuthContext';

export const Route = createFileRoute('/')({
  component: IndexPage,
});

function IndexPage(): React.JSX.Element {
  const { isAuthenticated, isLoading } = useAuthContext();

  if (isLoading) {
    return (
      <div
        className="flex min-h-screen items-center justify-center"
        role="status"
        aria-label="Cargando"
      >
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to="/tasks" replace />;
}
