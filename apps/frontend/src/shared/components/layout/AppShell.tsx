import React, { useState } from 'react';
import { Link, useRouter } from '@tanstack/react-router';
import { useAuthContext } from '@features/auth/hooks/useAuthContext';
import { Button } from '../ui/Button';

interface NavItem {
  label: string;
  to: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Tareas', to: '/tasks' },
  { label: 'Calendario', to: '/calendar' },
  { label: 'Balance de vida', to: '/balance' },
  { label: 'Analytics', to: '/analytics' },
  { label: 'Configuracion', to: '/settings' },
];

export function AppShell({ children }: { children: React.ReactNode }): React.JSX.Element {
  const { user, logout } = useAuthContext();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();

  const handleLogout = async (): Promise<void> => {
    await logout();
    void router.navigate({ to: '/login' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Top navigation bar ── */}
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 font-semibold text-blue-600 text-lg">
            <svg aria-hidden="true" className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
            Smart Task
          </Link>

          {/* Desktop navigation */}
          <nav aria-label="Navegación principal" className="hidden md:flex items-center gap-6">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors [&.active]:text-blue-600 [&.active]:font-semibold"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Desktop user controls */}
          <div className="hidden md:flex items-center gap-3">
            {user && (
              <Link
                to="/profile"
                className="text-sm text-gray-700 hover:text-blue-600 transition-colors"
                aria-label="Ir al perfil de usuario"
              >
                {user.name}
              </Link>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { void handleLogout(); }}
              aria-label="Cerrar sesión"
            >
              Salir
            </Button>
          </div>

          {/* Mobile hamburger */}
          <button
            type="button"
            className="md:hidden rounded-md p-2 text-gray-500 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            aria-controls="mobile-menu"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => { setMobileMenuOpen((prev) => !prev); }}
          >
            <svg aria-hidden="true" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <nav
            id="mobile-menu"
            aria-label="Navegación móvil"
            className="md:hidden border-t border-gray-200 bg-white px-4 py-3"
          >
            <ul className="flex flex-col gap-3">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="block text-sm font-medium text-gray-700 hover:text-blue-600"
                    onClick={() => { setMobileMenuOpen(false); }}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/profile"
                  className="block text-sm font-medium text-gray-700 hover:text-blue-600"
                  onClick={() => { setMobileMenuOpen(false); }}
                >
                  Perfil
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  className="text-sm font-medium text-red-600 hover:text-red-700"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    void handleLogout();
                  }}
                >
                  Cerrar sesión
                </button>
              </li>
            </ul>
          </nav>
        )}
      </header>

      {/* ── Page content ── */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}

// ── Auth layout (login, register, etc.) ──────────────────────────────────────

export function AuthLayout({ children }: { children: React.ReactNode }): React.JSX.Element {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}

// ── Onboarding layout ─────────────────────────────────────────────────────────

interface OnboardingLayoutProps {
  children: React.ReactNode;
  currentStep: number;
  totalSteps: number;
  stepLabel: string;
}

export function OnboardingLayout({
  children,
  currentStep,
  totalSteps,
  stepLabel,
}: OnboardingLayoutProps): React.JSX.Element {
  const progressPct = Math.round((currentStep / totalSteps) * 100);
  const progressStyle: React.CSSProperties = { width: `${progressPct.toString()}%` };

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 px-4 py-8 sm:px-6">
      <div className="mx-auto w-full max-w-lg">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900">Configura tu cuenta</h1>
          <p className="mt-1 text-sm text-gray-500">
            Paso {currentStep} de {totalSteps} — {stepLabel}
          </p>
        </div>

        {/* Progress bar */}
        <div
          role="progressbar"
          aria-valuenow={currentStep}
          aria-valuemin={1}
          aria-valuemax={totalSteps}
          aria-label={`Progreso de configuración: ${currentStep.toString()} de ${totalSteps.toString()}`}
          className="mb-8 h-2 w-full rounded-full bg-gray-200"
        >
          <div
            className="h-2 rounded-full bg-blue-600 transition-all duration-300"
            style={progressStyle}
          />
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">{children}</div>
      </div>
    </div>
  );
}
