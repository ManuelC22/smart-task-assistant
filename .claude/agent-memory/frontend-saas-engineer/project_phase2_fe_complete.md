---
name: project-phase2-fe-complete
description: Phase 2 frontend items P2-FE-001..012 implementation decisions and patterns established
metadata:
  type: project
---

Phase 2 Frontend (P2-FE-001 through P2-FE-012) is implemented and passing lint + type-check + build.

**Why:** MVP Phase 2 adds calendar views, task management panel, life balance dashboard, planning run trigger, and rejected tasks visualization.

**How to apply:** Use these patterns as reference when extending any Phase 2 feature in future conversations.

## Key decisions

- `PlanningRunResult` domain type was split into named sub-types `RejectedTask` and `PlanningConflict` to satisfy `@typescript-eslint/array-type` rule (no `Array<>` allowed).
- `UpdateTaskDto` changed from empty interface to `type` alias (`type UpdateTaskDto = Partial<CreateTaskDto>`) to avoid `no-empty-object-type` lint error.
- Zod v4 API: custom error messages use `error: () => 'message'` (not `errorMap`), and number error uses `error: 'message'` (not `invalid_type_error`).
- Calendar views implemented with CSS Grid + absolute positioning (no FullCalendar). `pixelsPerMinute` = 1.5 for day view, 1.2 for week view.
- `PlanningRunResult` stored in TanStack Query cache via `planningKeys.latestRun` key; calendar page reads from cache with `queryClient.getQueryData()` — no separate fetch hook needed.
- Analytics `Record<TaskCategory, number>` fields accessed directly without `?? 0` fallback (TypeScript knows all keys exist; `??` triggers unnecessary-condition lint error).
- Month view uses `(Date | null)[]` not `Array<Date | null>` and replaces non-null assertions with guarded assignments.

## New routes added
- `/_authenticated/calendar` → `_authenticated.calendar.tsx`
- `/_authenticated/balance` → `_authenticated.balance.tsx`
- Both registered in `src/app/router/routeTree.gen.ts`

## Feature folder structure created
- `features/tasks/api/`, `features/tasks/hooks/`, `features/tasks/components/`
- `features/calendar/api/`, `features/calendar/hooks/`, `features/calendar/components/`
- `features/analytics/api/`, `features/analytics/hooks/`, `features/analytics/components/`
