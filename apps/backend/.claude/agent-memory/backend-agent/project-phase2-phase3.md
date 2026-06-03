---
name: phase2-phase3-implementation
description: Planning Engine (Phase 2) y Google Calendar Integration (Phase 3) implementados — módulos, entidades, use-cases, tests
metadata:
  type: project
---

Planning Module y CalendarIntegrations Module implementados el 2026-06-02.

**Why:** Fase 2 y 3 del MVP backlog — motor de planificación determinístico y OAuth con Google Calendar.

**How to apply:** Ambos módulos ya están en AppModule. Cualquier cambio futuro debe mantener la separación domain/application/infrastructure/presentation.

Detalles de implementación:
- PlanningModule: use-cases CreatePlanningRunUseCase, GetPlanningRunUseCase, GetPlanningCalendarUseCase; value objects PriorityScore, TimeSlot, LifeAreaDeviation; puertos IBusyBlockPort, ILifeAreaTargetsPort; adapters CalendarBusyBlockAdapter, TypeOrmLifeAreaTargetsAdapter
- CalendarIntegrationsModule: use-cases Connect/Callback/Sync/Disconnect; AES-256-GCM token encryption; GoogleCalendarAdapter usando googleapis; InMemoryOAuthStateAdapter (state CSRF, 10min TTL); puertos TOKEN_ENCRYPTION_PORT, OAUTH_STATE_PORT, CALENDAR_TOKEN_STORE_PORT, GOOGLE_CALENDAR_PORT
- Migración: 1748900000000-PlanningAndCalendarPhase2Phase3.ts
- Tests: 47 passing (12 suites) - priority score, time slot, life area deviation, encryption, connect/disconnect
- Google Calendar summary/description NO se loguea (seguridad OWASP)
- Tokens encriptados en DB, nunca expuestos al dominio ni frontend

[[phase1-identity-module]]
