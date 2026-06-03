# Plan Técnico Incremental — MVP Smart Task Assistant

## Context

El proyecto **Smart Task Assistant** es un SaaS de organización inteligente de tareas. El MVP usa **reglas deterministas** (no IA generativa) para planificar tareas según prioridad, categoría, tiempo disponible, perfil de horario, porcentajes de balance de vida y disponibilidad de calendario.

**Stack confirmado:**

| Capa | Tecnología |
|---|---|
| Frontend | React + TypeScript + Vite + TanStack Router |
| Backend | NestJS + TypeScript (Modular Monolith) |
| Base de datos | PostgreSQL + TypeORM |
| Auth | JWT (15m) + Refresh Tokens rotativos (7d, argon2) |
| Calendario externo | Google Calendar (OAuth 2.0, backend-managed) |
| Infra target | AWS (ECS Fargate, RDS, Secrets Manager, CloudWatch) |
| Package manager | **pnpm** (siempre, nunca npm) |

**Decisiones arquitectónicas fijadas:**
- Modular Monolith para el MVP — sin microservicios.
- Clean Architecture en todos los módulos backend: `domain → application → infrastructure / presentation`.
- ORM: **TypeORM** con entidades ORM separadas de entidades de dominio.
- Planning Engine completamente aislado de Google Calendar y repositorios (inputs normalizados vía puertos).
- Google tokens nunca se exponen al frontend; se cifran en reposo con AES-256-GCM.
- Access token en memoria del cliente; refresh token en cookie HttpOnly+Secure+SameSite=strict.

---

## 1. Arquitectura propuesta

### Capas por módulo (dependencias solo hacia adentro)

```
domain → application → infrastructure / presentation
```

- **domain**: entidades, value objects, invariantes, interfaces de repositorio (puertos). Sin decoradores NestJS ni imports de TypeORM.
- **application**: use cases que orquestan reglas de negocio. Dependen de puertos, no de adaptadores.
- **infrastructure**: adaptadores TypeORM (repositorios concretos) y Google Calendar API. Implementan los puertos.
- **presentation**: controllers REST finos. Validan DTOs y delegan al use case. Sin lógica de negocio.

### Estructura de carpetas — Backend

```
apps/backend/src/
  modules/
    identity/
      domain/
      application/
      infrastructure/
      presentation/
    users/
    tasks/
    planning/
    calendar-integrations/
    analytics/
    notifications/
    audit/
  shared/
    domain/
    application/
    infrastructure/
    presentation/
    security/
    observability/
    validation/
  main.ts
  app.module.ts
```

### Estructura de carpetas — Frontend

```
apps/frontend/src/
  app/
    router/
    providers/
    layouts/
    error-boundaries/
  features/
    auth/
      components/
      pages/
      hooks/
      services/
      schemas/
      types/
    onboarding/
    tasks/
    planning-calendar/
    life-balance/
    google-calendar/
    settings/
    support/
  shared/
    api/
    components/
    design-system/
    hooks/
    utils/
    validation/
    types/
    constants/
  main.tsx
```

### Monorepo

```
smart-task-assistant/
  apps/
    backend/      ← NestJS
    frontend/     ← React + Vite
  packages/
    shared-types/ ← Contratos DTO compartidos (opcional, Phase 1+)
  docs/
  docker-compose.yml
  package.json    ← pnpm workspaces root
  pnpm-workspace.yaml
```

### AWS target (post-MVP)

```
CloudFront + S3 / Amplify   ← frontend
ALB → ECS Fargate           ← NestJS API
RDS PostgreSQL              ← persistencia
AWS Secrets Manager         ← secretos (JWT, Google OAuth, clave AES)
KMS                         ← cifrado de tokens
CloudWatch                  ← logs y métricas
SQS                         ← sync asíncrono de calendario (cuando aplique)
```

---

## 2. Módulos del sistema (bounded contexts)

| Módulo | Responsabilidad | Candidato extracción futura |
|---|---|---|
| Identity & Access | Registro, login, refresh rotation, recuperación, sesiones | Media |
| User Preferences | Perfil, horario laboral, disponibilidad, porcentajes objetivo | Baja |
| Task Management | Ciclo de vida y ownership de tareas | Media |
| Planning Engine | Priority score, scheduling, detección de conflictos | **Alta** |
| Calendar Integration | OAuth Google, sync, tokens cifrados, busy blocks | **Alta** |
| Analytics | Porcentajes por área, métricas de completitud | Media |
| Notifications | Recordatorios y alertas | Media |
| Audit & Support | Audit trail, diagnósticos | Baja |

**Regla de aislamiento:** ningún módulo puede importar repositorios de otro módulo directamente. La comunicación cross-context se hace vía interfaces (puertos) o eventos de dominio.

---

## 3. Modelo de dominio inicial

### Reglas de modelado

- Entidades de dominio ≠ entidades ORM. La capa de infraestructura mapea entre ambas.
- Invariantes en value objects, no en DTOs ni use cases.
- UUID v4 en todas las entidades (no IDs secuenciales — previene IDOR A01).
- `createdAt` / `updatedAt` / `deletedAt` (soft delete donde se requiere auditabilidad).
- Dominio sin imports de NestJS, TypeORM ni Google SDK.

### Value objects clave

| Value Object | Invariante |
|---|---|
| `LifeAreaTargets` | Suma de porcentajes = 100 (`P1-USR-007`) |
| `TaskSchedulingPolicy` | `splittable` + `minBlockDuration` — separa scheduling del aggregate `Task` |
| `PriorityScore` | Resultado versionado del planning engine (inmutable tras cálculo) |
| `AvailabilityWindow` | Día de semana + rango horario; sin solapes salvo permiso explícito |

### Perfiles de horario soportados

| Perfil | Descripción |
|---|---|
| `weekday_9h` | Lunes a viernes, 9h/día |
| `monday_saturday_7h_8h` | Lunes a sábado, 7-8h/día |
| `independent_flexible` | Sin horario fijo, planificación por disponibilidad y energía |

---

## 4. Entidades principales

```
User
UserProfile
WorkScheduleProfile
AvailabilityWindow
Task
TaskCategory (enum)
TaskPriority (enum)
TaskStatus (enum)
FlexibilityLevel (enum)
TaskScheduleBlock
LifeAreaTarget
PlanningRun
PlanningRule
CalendarIntegration
ExternalCalendarEvent
RefreshToken
AuditLog
```

### Migraciones TypeORM — Phase 1 (P1-DB-002..014)

| Migración | Tabla |
|---|---|
| P1-DB-002 | `users` |
| P1-DB-003 | `user_profiles` |
| P1-DB-004 | `refresh_tokens` (columna `token_hash`, no `token`) |
| P1-DB-005 | `work_schedule_profiles` |
| P1-DB-006 | `availability_windows` |
| P1-DB-007 | `tasks` |
| P1-DB-008 | `task_schedule_blocks` |
| P1-DB-009 | `life_area_targets` |
| P1-DB-010 | `planning_runs` |
| P1-DB-011 | `calendar_integrations` (columnas: `access_token_enc`, `refresh_token_enc`, `token_iv`, `token_tag`) |
| P1-DB-012 | `external_calendar_events` |
| P1-DB-013 | `audit_logs` |
| P1-DB-014 | `planning_rules` |

**Reglas de datos:** índices para queries por `user_id` y rangos de fecha; constraints para valores de enums; transacciones en cambios multi-paso; optimistic locking en updates concurrentes; sin N+1 queries.

---

## 5. Casos de uso (MVP)

### Identity & Access (P1-IAM-*)

- Registro con email único
- Login → access token (15m) + refresh token rotativo (7d)
- Refresh rotation con detección de reuse (revoca todas las sesiones del usuario)
- Logout con revocación del refresh token en DB
- Password recovery (request + confirm), sin enumeración de usuarios

### User Preferences (P1-USR-*)

- Obtener perfil del usuario autenticado
- Actualizar perfil (nombre, zona horaria, idioma)
- Configurar perfil de horario laboral
- Configurar ventanas de disponibilidad por día de semana
- Configurar porcentajes objetivo por área de vida (invariante suma=100)

### Task Management (P1-TASK-*)

- Crear · Actualizar · Completar · Postponer · Cancelar · Eliminar tarea
- Listar tareas con filtros (categoría, estado, rango de fechas)
- Obtener tarea por ID
- **Ownership verificado en cada use case** (userId en todos los WHERE)

### Planning Engine (P2-PLAN-*)

- Calcular `priorityScore`:
  ```
  priorityScore =
    explicitPriorityWeight +
    deadlineUrgencyWeight +
    categoryBalanceWeight +
    energyFitWeight +
    flexibilityWeight +
    recurrenceWeight −
    conflictPenalty
  ```
- Ejecutar planning run con entradas normalizadas (preferencias, disponibilidad, tareas, bloques existentes, busy blocks)
- Persistir resultado con metadata y versión de reglas

### Reglas deterministas del planning engine

1. Ejercicio recomendado en mañana temprana, tarde o noche
2. Trabajo profundo y estudio en ventanas de alta energía
3. Ocio y descanso extendido en fines de semana
4. Alta prioridad antes que tareas flexibles de baja prioridad
5. Escalación de prioridad por proximidad de deadline
6. Bloques sociales/ocio no se eliminan completamente en sobrecarga de trabajo
7. Descanso mínimo semanal protegido
8. No programar fuera de ventanas de disponibilidad del usuario
9. Sin solape con bloques planificados existentes
10. *(Phase 3)* Sin solape con busy blocks de Google Calendar

### Life-Area Balance (P2-BAL-*)

- Distribución real de tiempo por categoría (planificado y completado)
- Desviación vs porcentajes objetivo del usuario

### Calendar Integration (P3-CAL-*)

- Iniciar flujo OAuth (generar URL de autorización)
- Completar flujo OAuth (callback, almacenar tokens cifrados)
- Refresh automático de Google access token
- Sincronizar eventos de Google Calendar (lectura, idempotente)
- Detectar busy blocks en rango de fechas
- Crear bloque de tarea en Google Calendar (opcional por usuario)
- Desconectar integración con revocación de token en Google

---

## 6. Integración con Google Calendar

**ADR:** OAuth gestionado completamente en el backend. El frontend solo inicia el flujo y muestra estado de conexión. **Los provider tokens nunca se exponen al frontend.**

### Flujo OAuth

```
Frontend → GET /api/v1/integrations/google-calendar/connect
Backend  → genera URL de autorización con state anti-CSRF
Browser  → redirige a Google
Google   → callback a GET /api/v1/integrations/google-calendar/callback
Backend  → valida state, intercambia code, cifra tokens, persiste
Frontend ← recibe estado de conexión OK
```

### Reglas de seguridad (Google Calendar)

- Scopes mínimos necesarios (`calendar.readonly` para MVP, `calendar.events` para escritura opcional)
- Tokens cifrados AES-256-GCM en reposo; clave en AWS Secrets Manager / KMS
- `state` parameter validado en callback (anti-CSRF — `P3-CAL-018`)
- `redirect_uri` validado contra whitelist en backend (A04 + A10)
- Requests salientes pasan por `assertAllowedHost()` — whitelist de dominios Google
- Sync idempotente — sin duplicados en `external_calendar_events`
- Disconnect revoca token en Google y borra los cifrados locales
- ID token de Google verificado con `google-auth-library` oficial (A08)
- No loggear descripciones de eventos de calendario por defecto

### Aislamiento del planning engine

Los busy blocks entran al planning engine **como datos normalizados** vía puerto `ICalendarPort`. El engine no conoce Google, no hace requests HTTP, no importa SDKs externos.

---

## 7. Seguridad OWASP

Referencia completa: [security-guidelines.md](../.claude/security-guidelines.md)

| OWASP | Control mínimo MVP |
|---|---|
| **A01 Broken Access Control** | `userId` en todo WHERE; Guards en controllers; UUID v4; puertos en lugar de imports cross-context |
| **A02 Cryptographic Failures** | JWT secret ≥256 bits desde env; refresh token hasheado argon2; Google tokens AES-256-GCM; bcrypt cost ≥12; HTTPS + HSTS |
| **A03 Injection** | TypeORM parametrizado (sin concatenación); `ValidationPipe` global (`whitelist:true`, `forbidNonWhitelisted:true`); React escapa por defecto; sin `eval` |
| **A04 Insecure Design** | Rate limiting `@nestjs/throttler` en `/auth/*`; account lockout; `redirect_uri` whitelisted; reglas de negocio siempre en servidor |
| **A05 Security Misconfiguration** | Helmet (CSP/HSTS); CORS restrictivo desde env; `GlobalExceptionFilter` sin stack en prod; `.env` fuera de git |
| **A06 Vulnerable Components** | `pnpm audit --audit-level=high` en CI; Dependabot/Renovate; lockfile versionado; Docker con versión fija + non-root |
| **A07 Auth Failures** | Access token ≤15m; refresh rotativo 7d con detección de reuse; cookie HttpOnly+Secure+SameSite=strict; access token solo en memoria del cliente; logout invalida en DB |
| **A08 Integrity Failures** | ID token Google verificado con librería oficial; CI actions con versiones fijas; secrets en GitHub Secrets; `main` protegida con PR requerido |
| **A09 Logging Failures** | `AuditLogService` tipado por evento; logs JSON (Pino/Winston); sanitización de campos sensibles; alerta CloudWatch para `token_reuse_detected` |
| **A10 SSRF** | `assertAllowedHost()` en toda request saliente; `redirect_uri` whitelisted; IMDSv2 en EC2; HTTP client con timeout y redirects limitados |

### Security cross-cutting (SEC-001..009)

- CORS restrictivo (origenes desde env)
- Helmet.js (CSP, HSTS, X-Powered-By off)
- `ValidationPipe` global con whitelist
- Output encoding (React por defecto; auditar `dangerouslySetInnerHTML`)
- TypeORM parametrizado en todo query
- Errores seguros (sin stack trace en prod)
- Secrets fuera del código fuente
- API versioning `/api/v1/` desde el inicio
- Throttling global `ThrottlerModule`

---

## 8. Estrategia de pruebas

### Backend

| Tipo | Qué cubre |
|---|---|
| Unit | Reglas de dominio, `priorityScore`, cada regla de scheduling aislada, invariantes de value objects |
| Integration | Flujos auth + refresh rotation, ownership de tareas (user A → recurso user B = 403), adapter Google con mock, planning run completo |
| Contract | DTOs de API (forma de request/response) |
| Security | Rate limits, tokens inválidos, broken access control, password recovery sin enumeración |

### Frontend

| Tipo | Qué cubre |
|---|---|
| Unit | Utils y hooks |
| Component | Formularios e interacciones de calendario |
| E2E (Playwright) | Register/login, crear tarea, configurar porcentajes, generar plan, mover bloque, mock conexión Google |

### Quality gates (Definition of Done)

Antes de marcar cualquier feature como `DONE`:

- [ ] `pnpm lint` pasa
- [ ] `pnpm type-check` pasa
- [ ] `pnpm test` pasa
- [ ] `pnpm build` pasa
- [ ] Controles OWASP aplicados
- [ ] Sin datos sensibles en logs
- [ ] Observable (logs estructurados con correlation ID)
- [ ] Funciona en desktop y mobile (features de frontend)
- [ ] Contratos tipados (DTOs + interfaces de dominio)

---

## 9. Riesgos técnicos

| Riesgo | Impacto | Mitigación |
|---|---|---|
| Reglas de planning dispersas en el codebase | Alto costo de mantenimiento | Centralizar en `planning/domain`; versionar reglas como constantes inyectadas al engine |
| Fuga de tokens OAuth de Google Calendar | Compromiso de cuenta de usuario | AES-256-GCM, scopes mínimos, logs sanitizados, revocación en disconnect |
| Sobreplanificación irreal | Pérdida de confianza del usuario | Proteger descanso mínimo, checks de capacidad, exponer conflictos claramente |
| Auth SaaS débil | Account takeover | Refresh rotation, rate limiting, account lockout, recovery seguro sin enumeración |
| Tokens sensibles en browser storage | Sesión comprometida | Access token en memoria React, refresh en cookie HttpOnly |
| Erosión de límites entre bounded contexts | Acoplamiento, deuda técnica | Puertos/adaptadores, revisión de imports cross-context en CI |
| Entidades de dominio acopladas a TypeORM | Dominio difícil de testear y evolucionar | Entidades de dominio separadas de entidades ORM; mapeo explícito en infraestructura |
| Features de IA futuras que saltan controles de seguridad | Fuga de datos, acciones no autorizadas | Tool boundaries, validación de output, audit, aprobación humana (Phase 5) |

---

## 10. Fases de implementación

| Fase | Foco | Items backlog | Salida observable |
|---|---|---|---|
| **Phase 1 — Foundation** | Monorepo, CI/CD, schema DB, auth, perfil, task CRUD, frontend auth/onboarding | 67 (`P1-*`) + `SEC-*` | Usuario puede registrarse, configurar preferencias y gestionar tareas |
| **Phase 2 — Planning MVP** | Planning engine determinista, priority score, life-balance, vistas de calendario | 28 (`P2-*`) | Usuario genera plan con reglas y ve balance por área de vida |
| **Phase 3 — Google Calendar** | OAuth, cifrado de tokens, sync, conflict detection | 24 (`P3-*`) | Plan respeta busy blocks de Google Calendar |
| **Phase 4 — Analytics & Support** | Dashboards, audit, observabilidad | 18 (`P4-*`) | Métricas, trazabilidad y diagnósticos |
| **Phase 5 — AI-Ready (post-MVP)** | Capa de explicación IA, aprobación humana | 7 (`P5-*`) | No bloqueante para MVP |

### Secuencia de arranque — Phase 1

```
P1-SETUP-001..010  →  Monorepo + proyectos + tooling
SEC-001..009       →  Seguridad base (Helmet, CORS, ValidationPipe, ThrottlerModule)
P1-CICD-001..005   →  Pipeline CI/CD (lint/test/build, secret scan, audit)
P1-DB-001..014     →  TypeORM + migraciones PostgreSQL
P1-IAM-001..020    →  Módulo Identity & Access (backend)
P1-USR-001..014    →  Módulo User Preferences (backend)
P1-TASK-001..021   →  Módulo Task Management (backend)
P1-FE-001..012     →  Frontend: auth, onboarding, layout responsivo
```

---

## Referencia rápida — Backlog

El backlog completo de 153 items está en [.claude/task/mvp-backlog.md](../.claude/task/mvp-backlog.md).

Convenciones de ID: `PHASE-CONTEXT-NNN` | Prioridades: `P0` bloqueante · `P1` crítico · `P2` importante · `P3` deseable.
