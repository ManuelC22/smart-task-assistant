import React from 'react';
import { Navigate, Outlet, useLocation } from '@tanstack/react-router';
import { useAuthContext } from '@features/auth/hooks/useAuthContext';

/**
 * Protects routes that require authentication.
 * While the session is being restored via the silent-refresh flow,
 * shows a loading spinner instead of redirecting prematurely.
 */
export function AuthGuard(): React.JSX.Element {
  const { isAuthenticated, isLoading } = useAuthContext();
  const location = useLocation();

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
    // Preserve the intended destination so we can redirect after login
    return (
      <Navigate
        to="/login"
        search={{ redirect: location.pathname }}
        replace
      />
    );
  }

  return <Outlet />;
}

/**
 * Redirects already-authenticated users away from public-only routes
 * (login, register, password recovery).
 */
export function GuestGuard(): React.JSX.Element {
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

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
