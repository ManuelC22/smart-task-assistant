import React from 'react';
import { createFileRoute, Navigate, Outlet } from '@tanstack/react-router';
import { useAuthContext } from '@features/auth/hooks/useAuthContext';

export const Route = createFileRoute('/onboarding')({
  component: OnboardingRoot,
});

function OnboardingRoot(): React.JSX.Element {
  const { isAuthenticated, isLoading } = useAuthContext();

  if (isLoading) {
    return (
      <div
        className="flex min-h-screen items-center justify-center"
        role="status"
        aria-label="Verificando sesión"
      >
        <span className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
