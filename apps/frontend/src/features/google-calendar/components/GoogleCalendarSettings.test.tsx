import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GoogleCalendarSettings } from './GoogleCalendarSettings';
import * as hooks from '../hooks/useGoogleCalendar';
import type { GoogleCalendarConnectionStatus } from '../api/google-calendar.api';

// ── Test helpers ───────────────────────────────────────────────────────────────

function renderWithClient(ui: React.ReactElement): ReturnType<typeof render> {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>,
  );
}

const mockStatus = (
  overrides: Partial<GoogleCalendarConnectionStatus> = {},
): GoogleCalendarConnectionStatus => ({
  connected: false,
  email: null,
  lastSyncAt: null,
  syncError: null,
  ...overrides,
});

// ── Tests ──────────────────────────────────────────────────────────────────────

describe('GoogleCalendarSettings', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('shows loading spinner while fetching status', () => {
    vi.spyOn(hooks, 'useGoogleCalendarStatus').mockReturnValue({
      isLoading: true,
      isError: false,
      data: undefined,
    } as ReturnType<typeof hooks.useGoogleCalendarStatus>);

    vi.spyOn(hooks, 'useInitiateGoogleOAuth').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useInitiateGoogleOAuth>);

    vi.spyOn(hooks, 'useDisconnectGoogleCalendar').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useDisconnectGoogleCalendar>);

    vi.spyOn(hooks, 'useSyncGoogleCalendar').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useSyncGoogleCalendar>);

    renderWithClient(<GoogleCalendarSettings />);

    expect(
      screen.getByRole('status', { name: /cargando estado de google calendar/i }),
    ).toBeInTheDocument();
  });

  it('shows error alert when status fetch fails', () => {
    vi.spyOn(hooks, 'useGoogleCalendarStatus').mockReturnValue({
      isLoading: false,
      isError: true,
      data: undefined,
    } as ReturnType<typeof hooks.useGoogleCalendarStatus>);

    vi.spyOn(hooks, 'useInitiateGoogleOAuth').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useInitiateGoogleOAuth>);

    vi.spyOn(hooks, 'useDisconnectGoogleCalendar').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useDisconnectGoogleCalendar>);

    vi.spyOn(hooks, 'useSyncGoogleCalendar').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useSyncGoogleCalendar>);

    renderWithClient(<GoogleCalendarSettings />);

    expect(screen.getByRole('alert')).toHaveTextContent(
      /no se pudo verificar el estado/i,
    );
  });

  it('shows connect button when not connected', () => {
    vi.spyOn(hooks, 'useGoogleCalendarStatus').mockReturnValue({
      isLoading: false,
      isError: false,
      data: mockStatus({ connected: false }),
    } as ReturnType<typeof hooks.useGoogleCalendarStatus>);

    vi.spyOn(hooks, 'useInitiateGoogleOAuth').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useInitiateGoogleOAuth>);

    vi.spyOn(hooks, 'useDisconnectGoogleCalendar').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useDisconnectGoogleCalendar>);

    vi.spyOn(hooks, 'useSyncGoogleCalendar').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useSyncGoogleCalendar>);

    renderWithClient(<GoogleCalendarSettings />);

    expect(
      screen.getByRole('button', { name: /conectar cuenta de google calendar/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/no conectado/i)).toBeInTheDocument();
  });

  it('calls initiateOAuth.mutate when connect button is clicked', () => {
    const mutateSpy = vi.fn();

    vi.spyOn(hooks, 'useGoogleCalendarStatus').mockReturnValue({
      isLoading: false,
      isError: false,
      data: mockStatus({ connected: false }),
    } as ReturnType<typeof hooks.useGoogleCalendarStatus>);

    vi.spyOn(hooks, 'useInitiateGoogleOAuth').mockReturnValue({
      mutate: mutateSpy,
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useInitiateGoogleOAuth>);

    vi.spyOn(hooks, 'useDisconnectGoogleCalendar').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useDisconnectGoogleCalendar>);

    vi.spyOn(hooks, 'useSyncGoogleCalendar').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useSyncGoogleCalendar>);

    renderWithClient(<GoogleCalendarSettings />);

    fireEvent.click(
      screen.getByRole('button', { name: /conectar cuenta de google calendar/i }),
    );

    expect(mutateSpy).toHaveBeenCalledOnce();
  });

  it('shows connected state with email and sync controls', () => {
    vi.spyOn(hooks, 'useGoogleCalendarStatus').mockReturnValue({
      isLoading: false,
      isError: false,
      data: mockStatus({
        connected: true,
        email: 'usuario@gmail.com',
        lastSyncAt: '2026-06-01T10:00:00.000Z',
        syncError: null,
      }),
    } as ReturnType<typeof hooks.useGoogleCalendarStatus>);

    vi.spyOn(hooks, 'useInitiateGoogleOAuth').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useInitiateGoogleOAuth>);

    vi.spyOn(hooks, 'useDisconnectGoogleCalendar').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useDisconnectGoogleCalendar>);

    vi.spyOn(hooks, 'useSyncGoogleCalendar').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useSyncGoogleCalendar>);

    renderWithClient(<GoogleCalendarSettings />);

    expect(screen.getByText(/conectado/i)).toBeInTheDocument();
    expect(screen.getByText('usuario@gmail.com')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sincronizar eventos de google calendar ahora/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /desconectar google calendar/i })).toBeInTheDocument();
  });

  it('shows disconnect confirmation dialog when disconnect is clicked', () => {
    vi.spyOn(hooks, 'useGoogleCalendarStatus').mockReturnValue({
      isLoading: false,
      isError: false,
      data: mockStatus({ connected: true, email: 'test@gmail.com' }),
    } as ReturnType<typeof hooks.useGoogleCalendarStatus>);

    vi.spyOn(hooks, 'useInitiateGoogleOAuth').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useInitiateGoogleOAuth>);

    vi.spyOn(hooks, 'useDisconnectGoogleCalendar').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useDisconnectGoogleCalendar>);

    vi.spyOn(hooks, 'useSyncGoogleCalendar').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useSyncGoogleCalendar>);

    renderWithClient(<GoogleCalendarSettings />);

    fireEvent.click(screen.getByRole('button', { name: /desconectar google calendar/i }));

    expect(screen.getByRole('dialog', { name: /desconectar google calendar/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /desconectar$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cancelar/i })).toBeInTheDocument();
  });

  it('closes disconnect dialog when cancel is clicked', () => {
    vi.spyOn(hooks, 'useGoogleCalendarStatus').mockReturnValue({
      isLoading: false,
      isError: false,
      data: mockStatus({ connected: true, email: 'test@gmail.com' }),
    } as ReturnType<typeof hooks.useGoogleCalendarStatus>);

    vi.spyOn(hooks, 'useInitiateGoogleOAuth').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useInitiateGoogleOAuth>);

    vi.spyOn(hooks, 'useDisconnectGoogleCalendar').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useDisconnectGoogleCalendar>);

    vi.spyOn(hooks, 'useSyncGoogleCalendar').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useSyncGoogleCalendar>);

    renderWithClient(<GoogleCalendarSettings />);

    fireEvent.click(screen.getByRole('button', { name: /desconectar google calendar/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /cancelar/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows sync error message when a known syncError code is present', () => {
    vi.spyOn(hooks, 'useGoogleCalendarStatus').mockReturnValue({
      isLoading: false,
      isError: false,
      data: mockStatus({
        connected: true,
        email: 'test@gmail.com',
        syncError: 'token_expired',
      }),
    } as ReturnType<typeof hooks.useGoogleCalendarStatus>);

    vi.spyOn(hooks, 'useInitiateGoogleOAuth').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useInitiateGoogleOAuth>);

    vi.spyOn(hooks, 'useDisconnectGoogleCalendar').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useDisconnectGoogleCalendar>);

    vi.spyOn(hooks, 'useSyncGoogleCalendar').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useSyncGoogleCalendar>);

    renderWithClient(<GoogleCalendarSettings />);

    expect(
      screen.getByText(/tu sesion de google ha expirado/i),
    ).toBeInTheDocument();
  });

  it('does NOT render connect button when connected', () => {
    vi.spyOn(hooks, 'useGoogleCalendarStatus').mockReturnValue({
      isLoading: false,
      isError: false,
      data: mockStatus({ connected: true, email: 'test@gmail.com' }),
    } as ReturnType<typeof hooks.useGoogleCalendarStatus>);

    vi.spyOn(hooks, 'useInitiateGoogleOAuth').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useInitiateGoogleOAuth>);

    vi.spyOn(hooks, 'useDisconnectGoogleCalendar').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useDisconnectGoogleCalendar>);

    vi.spyOn(hooks, 'useSyncGoogleCalendar').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useSyncGoogleCalendar>);

    renderWithClient(<GoogleCalendarSettings />);

    expect(
      screen.queryByRole('button', { name: /conectar cuenta de google calendar/i }),
    ).not.toBeInTheDocument();
  });

  it('calls sync.mutate when sync button is clicked', async () => {
    const syncSpy = vi.fn();

    vi.spyOn(hooks, 'useGoogleCalendarStatus').mockReturnValue({
      isLoading: false,
      isError: false,
      data: mockStatus({ connected: true, email: 'test@gmail.com' }),
    } as ReturnType<typeof hooks.useGoogleCalendarStatus>);

    vi.spyOn(hooks, 'useInitiateGoogleOAuth').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useInitiateGoogleOAuth>);

    vi.spyOn(hooks, 'useDisconnectGoogleCalendar').mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useDisconnectGoogleCalendar>);

    vi.spyOn(hooks, 'useSyncGoogleCalendar').mockReturnValue({
      mutate: syncSpy,
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof hooks.useSyncGoogleCalendar>);

    renderWithClient(<GoogleCalendarSettings />);

    fireEvent.click(
      screen.getByRole('button', { name: /sincronizar eventos de google calendar ahora/i }),
    );

    await waitFor(() => {
      expect(syncSpy).toHaveBeenCalledOnce();
    });
  });
});
