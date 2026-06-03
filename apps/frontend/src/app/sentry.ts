import * as Sentry from '@sentry/react';

const dsn = import.meta.env.VITE_SENTRY_DSN as string | undefined;
const appVersion = import.meta.env.VITE_APP_VERSION as string | undefined;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function initSentry(router: any): void {
  if (!dsn) return;

  Sentry.init({
    dsn,
    environment: import.meta.env.MODE,
    enabled: !!dsn,
    release: appVersion,
    tracesSampleRate: 0.2,
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,
    ignoreErrors: [
      // Browser extensions
      'top.GLOBALS',
      'originalCreateNotification',
      'canvas.contentDocument',
      'MyApp_RemoveAllHighlights',
      // ResizeObserver loop limit exceeded (common in some browsers)
      'ResizeObserver loop limit exceeded',
      // Chunk loading errors (usually harmless)
      'ChunkLoadError',
      // Chrome extension errors
      'chrome-extension://',
    ],
    integrations: [
      Sentry.replayIntegration(),
      Sentry.browserTracingIntegration(),
      Sentry.tanstackRouterBrowserTracingIntegration(router),
    ],
  });
}
