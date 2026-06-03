---
name: project-phase2-phase3-complete
description: Phase 2 (Planning Calendar) and Phase 3 (Google Calendar integration) frontend implementation status
metadata:
  type: project
---

Phase 2 and Phase 3 frontend features are implemented and all quality gates pass (tsc, lint, build, 43 tests).

**Why:** MVP backlog items P2-FE-001 to P2-FE-012 and P3-FE-001 to P3-FE-004 required calendar views, task management UI, life-balance dashboard, and Google Calendar OAuth integration screen.

**How to apply:** These features are complete. Future work should build on the established patterns rather than re-implementing them. Key integration points:
- Planning calendar uses `useLatestPlanningRun` (persistent via backend `/planning/runs/latest`) — not ephemeral cache only
- Google Calendar OAuth is always initiated through backend (`/integrations/google-calendar/connect`) — frontend never receives tokens
- Settings page at `/settings` route hosts Google Calendar integration panel
- `TaskActions` component handles confirmation dialogs for destructive actions (cancel, delete)

**Established patterns:**
- Test files do not import `React` directly (React 19 + jsdom, no JSX transform needed in tests)
- `aria-label` values in tests must match the component's exact `aria-label` attributes (not button text) — several tests were corrected to use full `aria-label` strings like "Conectar cuenta de Google Calendar" and "Sincronizar eventos de Google Calendar ahora"
- `vi.spyOn` on hook modules is the pattern for mocking React Query hooks in component tests

See [[project_smarttask]] for overall backlog and stack context.
