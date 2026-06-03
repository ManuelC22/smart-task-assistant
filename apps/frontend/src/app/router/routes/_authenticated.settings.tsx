import React from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { GoogleCalendarSettings } from '@features/google-calendar/components/GoogleCalendarSettings';

export const Route = createFileRoute('/_authenticated/settings')({
  component: SettingsPage,
});

function SettingsPage(): React.JSX.Element {
  return (
    <div className="space-y-8 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900">Configuracion</h1>

      {/* ── Integrations section ─────────────────────────────────────────────── */}
      <section aria-labelledby="integrations-heading">
        <h2
          id="integrations-heading"
          className="mb-4 text-base font-semibold text-gray-700 uppercase tracking-wide"
        >
          Integraciones
        </h2>
        <GoogleCalendarSettings />
      </section>
    </div>
  );
}
