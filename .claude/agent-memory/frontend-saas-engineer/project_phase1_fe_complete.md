---
name: project-phase1-fe-complete
description: Phase 1 Frontend (P1-FE-001 through P1-FE-012) implementation decisions, patterns, and conventions established
metadata:
  type: project
---

Phase 1 Frontend fully implemented and passing lint + build as of 2026-06-02.

**Why:** MVP baseline — auth, onboarding, profile, routing, HTTP client, layout.

**How to apply:** Use these patterns as the baseline for all future frontend features.

## Key decisions

- **Auth context split across 3 files** to satisfy `react-refresh/only-export-components`:
  - `authContextDef.ts` — `createContext` call only (no components)
  - `AuthContext.tsx` — `AuthProvider` component only
  - `useAuthContext.ts` — `useAuthContext` hook only
  - Imports: `AppProviders` imports from `AuthContext.tsx`; all feature code imports from `useAuthContext.ts`

- **Zod v4.4.x** is installed. API differences vs v3:
  - Use `z.email()` not `.string().email()` (the latter is deprecated)
  - Use `{ error: '...' }` not `{ required_error: '...', invalid_type_error: '...' }` in enum/number params

- **Tailwind v4** via `@tailwindcss/vite` plugin. CSS entry point is `src/styles.css` with `@import "tailwindcss"`.

- **TanStack Router** uses file-based routing. `vite.config.ts` has `generatedRouteTree: './src/app/router/routeTree.gen.ts'`. The generated file is excluded from `tsconfig.json` and `eslint.config.mjs`.

- **Protected routes** implemented via layout route `_authenticated.tsx` which checks `useAuthContext`. Onboarding routes are protected inline (no AppShell wrapper).

- **`react-hook-form` `useFieldArray`** with numbered template literals in `register()` requires `eslint-disable-next-line @typescript-eslint/restrict-template-expressions` comments — these are forced by the react-hook-form API type signature.

- **`tsconfig.json`**: removed `ignoreDeprecations: "6.0"` (invalid for TS 5.x). Added `src/vite-env.d.ts` with `/// <reference types="vite/client" />` for `ImportMeta.env`.

- **`@eslint/js`** was missing and had to be added as devDependency.

- **Audit status**: No frontend production vulnerabilities. The `uuid` critical is in `apps__backend>google-auth-library` transitive path, not frontend.

## Route tree

| Path | Protection | Layout |
|------|-----------|--------|
| `/` | none — redirects based on auth | none |
| `/login` | guest (redirect if authed) | AuthLayout |
| `/register` | guest | AuthLayout |
| `/forgot-password` | none | AuthLayout |
| `/reset-password?token=` | none | AuthLayout |
| `/onboarding/schedule` | auth check inline | OnboardingLayout |
| `/onboarding/availability` | auth check inline | OnboardingLayout |
| `/onboarding/life-balance` | auth check inline | OnboardingLayout |
| `/_authenticated/tasks` | _authenticated layout | AppShell |
| `/_authenticated/profile` | _authenticated layout | AppShell |
