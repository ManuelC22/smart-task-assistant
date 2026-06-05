# MVP Technical Backlog - Smart Task Assistant SaaS

## 📊 Estado Actual (2026-06-03)

**Completado: 55/153 items (36%)**

### ✅ Completadas Recientemente:
- **Phase 2 — Planning MVP** (28 items) — Motor de planificación con priorityScore, 10+ reglas, life-area balance
- **Phase 3 — Google Calendar Integration** (24 items) — OAuth 2.0, sincronización, UI en `/settings`
- **Sentry Integration** — Error monitoring global, transaction tracing, React Query integration

### 🟢 Listo para Testing:
- Planning Calendar UI (diaria, semanal, mensual)
- Google Calendar connect/sync/disconnect
- Life-balance dashboard
- Endpoints: `/api/v1/planning/*`, `/api/v1/integrations/google-calendar/*`

### ⏳ Próximas Prioridades:
1. Phase 1 — Database migrations formales y Phase 1 refinamientos
2. Phase 4 — Analytics module y observabilidad mejorada

---

## Convenciones

- **ID**: `PHASE-CONTEXT-NNN`
- **Tipo**: `SETUP` | `FEATURE` | `SECURITY` | `INFRA` | `TEST` | `OBS`
- **Prioridad**: `P0` (bloqueante) | `P1` (crítico) | `P2` (importante) | `P3` (deseable)
- **Estado**: `TODO` | `IN_PROGRESS` | `DONE`

---

## Phase 1 — Foundation

### 1.1 Repository and Project Setup

| ID | Tipo | Prioridad | Estado | Título |
|---|---|---|---|---|
| P1-SETUP-001 | SETUP | P0 | TODO | Inicializar monorepo con pnpm workspaces |
| P1-SETUP-002 | SETUP | P0 | TODO | Crear proyecto backend NestJS + TypeScript |
| P1-SETUP-003 | SETUP | P0 | TODO | Crear proyecto frontend React + TypeScript + Vite + TanStack Router |
| P1-SETUP-004 | SETUP | P0 | TODO | Configurar ESLint y Prettier en backend y frontend |
| P1-SETUP-005 | SETUP | P0 | TODO | Configurar TypeScript strict mode en ambos proyectos |
| P1-SETUP-006 | SETUP | P1 | TODO | Configurar Jest en backend |
| P1-SETUP-007 | SETUP | P1 | TODO | Configurar Vitest en frontend |
| P1-SETUP-008 | INFRA | P1 | TODO | Configurar Docker Compose para desarrollo local (PostgreSQL) |
| P1-SETUP-009 | INFRA | P1 | TODO | Configurar variables de entorno con validación de esquema (class-validator o zod) |
| P1-SETUP-010 | SETUP | P1 | TODO | Configurar .gitignore para secrets, node_modules, dist, .env |

### 1.2 CI/CD Baseline

| ID | Tipo | Prioridad | Estado | Título |
|---|---|---|---|---|
| P1-CICD-001 | INFRA | P1 | TODO | Configurar pipeline CI: lint + type-check + test + build |
| P1-CICD-002 | INFRA | P1 | TODO | Configurar secret scanning en CI |
| P1-CICD-003 | INFRA | P1 | TODO | Configurar dependency vulnerability scanning (npm audit / Snyk) |
| P1-CICD-004 | INFRA | P2 | TODO | Configurar SAST básico en pipeline |
| P1-CICD-005 | INFRA | P2 | TODO | Configurar stage de validación de build del frontend |

### 1.3 Database Schema Baseline

| ID | Tipo | Prioridad | Estado | Título |
|---|---|---|---|---|
| P1-DB-001 | FEATURE | P0 | TODO | Configurar TypeORM o Prisma con conexión a PostgreSQL |
| P1-DB-002 | FEATURE | P0 | TODO | Migration: tabla `users` |
| P1-DB-003 | FEATURE | P0 | TODO | Migration: tabla `user_profiles` |
| P1-DB-004 | FEATURE | P0 | TODO | Migration: tabla `refresh_tokens` |
| P1-DB-005 | FEATURE | P0 | TODO | Migration: tabla `work_schedule_profiles` |
| P1-DB-006 | FEATURE | P1 | TODO | Migration: tabla `availability_windows` |
| P1-DB-007 | FEATURE | P1 | TODO | Migration: tabla `tasks` |
| P1-DB-008 | FEATURE | P1 | TODO | Migration: tabla `task_schedule_blocks` |
| P1-DB-009 | FEATURE | P1 | TODO | Migration: tabla `life_area_targets` |
| P1-DB-010 | FEATURE | P1 | TODO | Migration: tabla `planning_runs` |
| P1-DB-011 | FEATURE | P1 | TODO | Migration: tabla `calendar_integrations` |
| P1-DB-012 | FEATURE | P1 | TODO | Migration: tabla `external_calendar_events` |
| P1-DB-013 | FEATURE | P2 | TODO | Migration: tabla `audit_logs` |
| P1-DB-014 | FEATURE | P2 | TODO | Migration: tabla `planning_rules` |

### 1.4 Identity and Access Module (Backend)

| ID | Tipo | Prioridad | Estado | Título |
|---|---|---|---|---|
| P1-IAM-001 | FEATURE | P0 | TODO | Dominio: entidades `User` y `RefreshToken` sin dependencias de framework |
| P1-IAM-002 | FEATURE | P0 | TODO | Use case: registro de usuario con validación de email único |
| P1-IAM-003 | FEATURE | P0 | TODO | Use case: login con JWT access token y refresh token |
| P1-IAM-004 | FEATURE | P0 | TODO | Use case: refresh token rotation con detección de reuse |
| P1-IAM-005 | FEATURE | P0 | TODO | Use case: logout con revocación de refresh token |
| P1-IAM-006 | SECURITY | P0 | TODO | Hashing de contraseña con argon2id (recomendación OWASP; sustituye bcrypt — deps ya incluyen argon2 0.43) |
| P1-IAM-007 | SECURITY | P0 | TODO | JWT firmado con RS256 o HS256 con secret seguro |
| P1-IAM-008 | SECURITY | P0 | TODO | Refresh token almacenado como hash en base de datos |
| P1-IAM-009 | SECURITY | P1 | TODO | Rate limiting en endpoints de autenticación |
| P1-IAM-010 | FEATURE | P1 | TODO | Use case: password recovery (solicitud + validación de token) |
| P1-IAM-011 | FEATURE | P1 | TODO | Repositorio de usuarios con abstracción en capa de aplicación |
| P1-IAM-012 | FEATURE | P1 | TODO | Controller REST: `POST /auth/register` |
| P1-IAM-013 | FEATURE | P1 | TODO | Controller REST: `POST /auth/login` |
| P1-IAM-014 | FEATURE | P1 | TODO | Controller REST: `POST /auth/refresh` |
| P1-IAM-015 | FEATURE | P1 | TODO | Controller REST: `POST /auth/logout` |
| P1-IAM-016 | FEATURE | P1 | TODO | Controller REST: `POST /auth/password-recovery/request` |
| P1-IAM-017 | FEATURE | P1 | TODO | Controller REST: `POST /auth/password-recovery/confirm` |
| P1-IAM-018 | SECURITY | P1 | TODO | Guard JWT para rutas protegidas |
| P1-IAM-019 | TEST | P1 | TODO | Unit tests: use cases de autenticación |
| P1-IAM-020 | TEST | P1 | TODO | Integration tests: flujo completo de auth y refresh rotation |

### 1.5 User Preferences Module (Backend)

| ID | Tipo | Prioridad | Estado | Título |
|---|---|---|---|---|
| P1-USR-001 | FEATURE | P0 | TODO | Dominio: entidades `UserProfile`, `WorkScheduleProfile`, `AvailabilityWindow`; value object `LifeAreaTargets` con invariante de suma=100 |
| P1-USR-002 | FEATURE | P1 | TODO | Use case: obtener perfil de usuario autenticado |
| P1-USR-003 | FEATURE | P1 | TODO | Use case: actualizar perfil (nombre, zona horaria, idioma) |
| P1-USR-004 | FEATURE | P1 | TODO | Use case: configurar perfil de horario laboral (`weekday_9h`, `monday_saturday_7h_8h`, `independent_flexible`) |
| P1-USR-005 | FEATURE | P1 | TODO | Use case: configurar ventanas de disponibilidad por día de semana |
| P1-USR-006 | FEATURE | P1 | TODO | Use case: configurar porcentajes objetivo por área de vida |
| P1-USR-007 | FEATURE | P1 | TODO | Dominio: invariante de `LifeAreaTargets` — suma de porcentajes debe ser 100 (validar en value object, no en DTO ni use case) |
| P1-USR-008 | FEATURE | P1 | TODO | Controller REST: `GET /users/me` |
| P1-USR-009 | FEATURE | P1 | TODO | Controller REST: `PATCH /users/me/profile` |
| P1-USR-010 | FEATURE | P1 | TODO | Controller REST: `PUT /users/me/schedule-profile` |
| P1-USR-011 | FEATURE | P1 | TODO | Controller REST: `PUT /users/me/availability` |
| P1-USR-012 | FEATURE | P1 | TODO | Controller REST: `PUT /users/me/life-area-targets` |
| P1-USR-013 | SECURITY | P1 | TODO | Verificación de ownership en todos los endpoints de preferencias |
| P1-USR-014 | TEST | P2 | TODO | Unit tests: validaciones de configuración de usuario |

### 1.6 Task Management Module (Backend)

| ID | Tipo | Prioridad | Estado | Título |
|---|---|---|---|---|
| P1-TASK-001 | FEATURE | P0 | TODO | Dominio: entidad `Task` con campos: título, descripción, categoría, prioridad, duración estimada, deadline, flexibilidad, ventana preferida, recurrencia; value object `TaskSchedulingPolicy` con campos splittable y min_block_duration (scheduling concerns separados del aggregate raíz) |
| P1-TASK-002 | FEATURE | P0 | TODO | Dominio: enums `TaskCategory`, `TaskPriority`, `TaskStatus`, `FlexibilityLevel` |
| P1-TASK-003 | FEATURE | P1 | TODO | Use case: crear tarea |
| P1-TASK-004 | FEATURE | P1 | TODO | Use case: actualizar tarea |
| P1-TASK-005 | FEATURE | P1 | TODO | Use case: completar tarea |
| P1-TASK-006 | FEATURE | P1 | TODO | Use case: postponer tarea |
| P1-TASK-007 | FEATURE | P1 | TODO | Use case: cancelar tarea |
| P1-TASK-008 | FEATURE | P1 | TODO | Use case: eliminar tarea |
| P1-TASK-009 | FEATURE | P1 | TODO | Use case: listar tareas del usuario con filtros (categoría, estado, rango de fechas) |
| P1-TASK-010 | FEATURE | P1 | TODO | Use case: obtener tarea por ID |
| P1-TASK-011 | SECURITY | P0 | TODO | Verificación de ownership en todos los use cases de tareas |
| P1-TASK-012 | FEATURE | P1 | TODO | Controller REST: `POST /tasks` |
| P1-TASK-013 | FEATURE | P1 | TODO | Controller REST: `GET /tasks` |
| P1-TASK-014 | FEATURE | P1 | TODO | Controller REST: `GET /tasks/:id` |
| P1-TASK-015 | FEATURE | P1 | TODO | Controller REST: `PATCH /tasks/:id` |
| P1-TASK-016 | FEATURE | P1 | TODO | Controller REST: `PATCH /tasks/:id/complete` |
| P1-TASK-017 | FEATURE | P1 | TODO | Controller REST: `PATCH /tasks/:id/postpone` |
| P1-TASK-018 | FEATURE | P1 | TODO | Controller REST: `PATCH /tasks/:id/cancel` |
| P1-TASK-019 | FEATURE | P1 | TODO | Controller REST: `DELETE /tasks/:id` |
| P1-TASK-020 | TEST | P1 | TODO | Unit tests: use cases de gestión de tareas |
| P1-TASK-021 | TEST | P1 | TODO | Integration tests: API de tareas con autenticación |

### 1.7 Frontend - Auth and Onboarding

| ID | Tipo | Prioridad | Estado | Título |
|---|---|---|---|---|
| P1-FE-001 | SETUP | P0 | TODO | Configurar TanStack Router con rutas protegidas y públicas |
| P1-FE-002 | SETUP | P0 | TODO | Configurar cliente HTTP con interceptor de refresh token |
| P1-FE-003 | SETUP | P0 | TODO | Configurar almacenamiento de access token en memoria (no localStorage) |
| P1-FE-004 | FEATURE | P0 | TODO | Pantalla de registro con validación frontend |
| P1-FE-005 | FEATURE | P0 | TODO | Pantalla de login con validación frontend |
| P1-FE-006 | FEATURE | P1 | TODO | Flujo de recuperación de contraseña |
| P1-FE-007 | FEATURE | P1 | TODO | Pantalla de onboarding: configuración de perfil de horario |
| P1-FE-008 | FEATURE | P1 | TODO | Pantalla de onboarding: configuración de disponibilidad |
| P1-FE-009 | FEATURE | P1 | TODO | Pantalla de onboarding: configuración de porcentajes de vida |
| P1-FE-010 | FEATURE | P1 | TODO | Pantalla de perfil de usuario editable |
| P1-FE-011 | SECURITY | P0 | TODO | No exponer access token en URL ni en logs de consola |
| P1-FE-012 | FEATURE | P1 | TODO | Componente de layout responsivo (desktop y mobile) |

---

## Phase 2 — Planning MVP

### 2.1 Planning Engine (Backend)

| ID | Tipo | Prioridad | Estado | Título |
|---|---|---|---|---|
| P2-PLAN-001 | FEATURE | P0 | DONE | Definir contrato de entrada del planning engine: preferencias, disponibilidad, tareas, bloques existentes, eventos de calendario |
| P2-PLAN-002 | FEATURE | P0 | DONE | Definir contrato de salida: bloques sugeridos, conflictos, tareas rechazadas con razón, impacto en balance, metadata, versión de reglas |
| P2-PLAN-003 | FEATURE | P0 | DONE | Implementar cálculo de `priorityScore` con factores: prioridad explícita, urgencia de deadline, déficit de categoría, duración, flexibilidad, ajuste de energía, recurrencia |
| P2-PLAN-004 | FEATURE | P0 | DONE | Implementar regla: ejercicio recomendado en mañana temprana, tarde o noche |
| P2-PLAN-005 | FEATURE | P0 | DONE | Implementar regla: trabajo profundo y estudio en ventanas de alta energía |
| P2-PLAN-006 | FEATURE | P0 | DONE | Implementar regla: ocio y descanso extendido en fines de semana o festivos |
| P2-PLAN-007 | FEATURE | P0 | DONE | Implementar regla: tareas de alta prioridad antes que tareas flexibles de baja prioridad |
| P2-PLAN-008 | FEATURE | P0 | DONE | Implementar regla: escalación de prioridad por proximidad de deadline |
| P2-PLAN-009 | FEATURE | P0 | DONE | Implementar regla: bloques de social y ocio no se eliminan completamente en sobrecarga de trabajo |
| P2-PLAN-010 | FEATURE | P0 | DONE | Implementar regla: protección de descanso mínimo semanal |
| P2-PLAN-011 | FEATURE | P0 | DONE | Implementar regla: no programar fuera de ventanas de disponibilidad del usuario |
| P2-PLAN-012 | FEATURE | P0 | DONE | Implementar detección de conflictos entre bloques planificados |
| P2-PLAN-013 | FEATURE | P1 | DONE | Implementar soporte para tareas splittable con duración mínima de bloque |
| P2-PLAN-014 | FEATURE | P1 | DONE | Versionado de configuración de reglas como constantes en dominio; el use case inyecta la versión al planning engine — el engine no accede a BD para leer su propia configuración |
| P2-PLAN-015 | FEATURE | P1 | DONE | Use case: ejecutar planning run para un usuario |
| P2-PLAN-016 | FEATURE | P1 | DONE | Persistir resultado del planning run con metadata y versión de reglas |
| P2-PLAN-017 | FEATURE | P1 | DONE | Controller REST: `POST /planning/run` |
| P2-PLAN-018 | FEATURE | P1 | DONE | Controller REST: `GET /planning/runs/:id` |
| P2-PLAN-019 | TEST | P0 | DONE | Unit tests: cálculo de priorityScore con todos los factores |
| P2-PLAN-020 | TEST | P0 | DONE | Unit tests: cada regla de planificación de forma aislada |
| P2-PLAN-021 | TEST | P1 | DONE | Integration test: planning run completo con escenario real de usuario |

### 2.2 Life-Area Balance Module (Backend)

| ID | Tipo | Prioridad | Estado | Título |
|---|---|---|---|---|
| P2-BAL-001 | FEATURE | P1 | DONE | Use case: calcular distribución real de tiempo por categoría (planificado y completado) |
| P2-BAL-002 | FEATURE | P1 | DONE | Use case: calcular desviación vs porcentajes objetivo del usuario |
| P2-BAL-003 | FEATURE | P1 | DONE | Controller REST: `GET /analytics/life-balance` |
| P2-BAL-004 | TEST | P1 | DONE | Unit tests: cálculo de balance y desviación de categorías |

### 2.3 Frontend - Planning Calendar

| ID | Tipo | Prioridad | Estado | Título |
|---|---|---|---|---|
| P2-FE-001 | FEATURE | P1 | DONE | Vista de calendario diario con bloques de tareas |
| P2-FE-002 | FEATURE | P1 | DONE | Vista de calendario semanal con bloques de tareas |
| P2-FE-003 | FEATURE | P2 | DONE | Vista de calendario mensual |
| P2-FE-004 | FEATURE | P1 | DONE | Indicadores visuales de prioridad de tarea |
| P2-FE-005 | FEATURE | P1 | DONE | Indicadores visuales de categoría de vida |
| P2-FE-006 | FEATURE | P1 | DONE | Visualización de conflictos en calendario |
| P2-FE-007 | FEATURE | P1 | DONE | Visualización de bloques sugeridos vs confirmados |
| P2-FE-008 | FEATURE | P1 | DONE | Visualización de tareas completadas y postponidas |
| P2-FE-009 | FEATURE | P1 | DONE | Panel de gestión de tareas: crear, editar, completar, postponer, cancelar |
| P2-FE-010 | FEATURE | P1 | DONE | Pantalla de life-balance dashboard con porcentajes reales vs objetivos |
| P2-FE-011 | FEATURE | P1 | DONE | Acción de usuario para ejecutar planning run |
| P2-FE-012 | FEATURE | P1 | DONE | Visualización de tareas rechazadas con motivo del planning engine |

---

## Phase 3 — Google Calendar Integration

### 3.1 Calendar Integration Module (Backend)

| ID | Tipo | Prioridad | Estado | Título |
|---|---|---|---|---|
| P3-CAL-001 | FEATURE | P0 | DONE | Configurar OAuth 2.0 con Google Calendar (scopes mínimos requeridos) |
| P3-CAL-002 | SECURITY | P0 | DONE | Cifrar provider tokens en reposo (AES-256 o KMS) |
| P3-CAL-003 | SECURITY | P0 | DONE | No exponer provider tokens al frontend ni a logs |
| P3-CAL-004 | FEATURE | P0 | DONE | Use case: iniciar flujo OAuth (generar URL de autorización) |
| P3-CAL-005 | FEATURE | P0 | DONE | Use case: completar flujo OAuth (recibir callback, almacenar tokens cifrados) |
| P3-CAL-006 | FEATURE | P0 | DONE | Use case: refresh automático de Google access token cuando expira |
| P3-CAL-007 | FEATURE | P0 | DONE | Use case: sincronizar eventos de Google Calendar del usuario (lectura) |
| P3-CAL-008 | FEATURE | P0 | DONE | Use case: detectar bloques ocupados del usuario en rango de fechas |
| P3-CAL-009 | FEATURE | P1 | DONE | Use case: crear bloque de tarea planificada en Google Calendar (opcional por usuario) |
| P3-CAL-010 | FEATURE | P1 | DONE | Use case: desconectar integración con revocación de token en Google |
| P3-CAL-011 | FEATURE | P1 | DONE | Operación de sync idempotente (evitar duplicados en `external_calendar_events`) |
| P3-CAL-012 | FEATURE | P1 | DONE | Manejo de fallos del proveedor externo con reintentos seguros |
| P3-CAL-013 | FEATURE | P1 | DONE | Controller REST: `GET /integrations/google-calendar/connect` |
| P3-CAL-014 | FEATURE | P1 | DONE | Controller REST: `GET /integrations/google-calendar/callback` |
| P3-CAL-015 | FEATURE | P1 | DONE | Controller REST: `POST /integrations/google-calendar/sync` |
| P3-CAL-016 | FEATURE | P1 | DONE | Controller REST: `DELETE /integrations/google-calendar` |
| P3-CAL-017 | FEATURE | P1 | DONE | Controller REST: `GET /integrations/google-calendar/status` |
| P3-CAL-018 | SECURITY | P0 | DONE | Validar state parameter del callback OAuth para prevenir CSRF |
| P3-CAL-019 | TEST | P1 | DONE | Integration tests: flujo OAuth completo con mock de Google |
| P3-CAL-020 | TEST | P1 | DONE | Unit tests: detección de conflictos con bloques de Google Calendar |

### 3.2 Planning Engine - Calendar Constraints

| ID | Tipo | Prioridad | Estado | Título |
|---|---|---|---|---|
| P3-PLAN-001 | FEATURE | P0 | DONE | Integrar busy blocks de Google Calendar como entrada del planning engine |
| P3-PLAN-002 | FEATURE | P0 | DONE | Implementar restricción: no superponer tareas con eventos de Google Calendar |
| P3-PLAN-003 | TEST | P1 | DONE | Unit tests: planning engine con busy blocks de calendario externo |

### 3.3 Frontend - Google Calendar

| ID | Tipo | Prioridad | Estado | Título |
|---|---|---|---|---|
| P3-FE-001 | FEATURE | P1 | DONE | Pantalla de configuración: conectar cuenta Google Calendar |
| P3-FE-002 | FEATURE | P1 | DONE | Pantalla de configuración: estado de conexión y opción de desconectar |
| P3-FE-003 | FEATURE | P1 | DONE | Visualización de eventos importados de Google Calendar en vistas de calendario |
| P3-FE-004 | FEATURE | P1 | DONE | Toggle de usuario para crear bloques de tarea en Google Calendar |

---

## Phase 4 — Analytics and Support

### 4.1 Analytics Module (Backend)

| ID | Tipo | Prioridad | Estado | Título |
|---|---|---|---|---|
| P4-ANA-001 | FEATURE | P2 | TODO | Use case: métricas de tasa de completitud de tareas por categoría |
| P4-ANA-002 | FEATURE | P2 | TODO | Use case: tiempo planificado vs completado por categoría en rango de fechas |
| P4-ANA-003 | FEATURE | P2 | TODO | Use case: tasa de tareas reagendadas y perdidas |
| P4-ANA-004 | FEATURE | P2 | TODO | Use case: tasa de conflictos de calendario |
| P4-ANA-005 | FEATURE | P2 | TODO | Use case: historial de planning runs con resultado y versión de reglas |
| P4-ANA-006 | FEATURE | P2 | TODO | Controller REST: `GET /analytics/summary` |
| P4-ANA-007 | FEATURE | P2 | TODO | Controller REST: `GET /analytics/planning-runs` |

### 4.2 Audit and Support Module (Backend)

| ID | Tipo | Prioridad | Estado | Título |
|---|---|---|---|---|
| P4-AUD-001 | FEATURE | P2 | TODO | Registrar eventos de audit: login, cambio de contraseña, conexión y desconexión de Google Calendar, eliminación de cuenta |
| P4-AUD-002 | OBS | P1 | TODO | Logs estructurados con correlation ID en todas las requests |
| P4-AUD-003 | OBS | P1 | TODO | Métricas: tasa de error, latencia p95/p99, planning run success rate |
| P4-AUD-004 | OBS | P1 | TODO | Métricas: fallas de autenticación, intentos de refresh inválidos |
| P4-AUD-005 | OBS | P2 | TODO | Métricas: sync de Google Calendar success/failure rate |
| P4-AUD-006 | SECURITY | P1 | TODO | Validar que logs no contienen tokens, contraseñas ni datos sensibles de calendario |

### 4.3 Frontend - Analytics Dashboard

| ID | Tipo | Prioridad | Estado | Título |
|---|---|---|---|---|
| P4-FE-001 | FEATURE | P2 | TODO | Dashboard de balance de vida: gráfico de distribución real vs objetivo |
| P4-FE-002 | FEATURE | P2 | TODO | Visualización de tasa de completitud de tareas por categoría |
| P4-FE-003 | FEATURE | P2 | TODO | Historial de planning runs con estado y resultado |
| P4-FE-004 | FEATURE | P2 | TODO | Indicadores de tareas perdidas y reagendadas |

---

## Phase 5 — AI-Ready Evolution

> Esta fase no es parte del MVP. Se incluye en el backlog para asegurar que la arquitectura del MVP no bloquee su implementación futura.

| ID | Tipo | Prioridad | Estado | Título |
|---|---|---|---|---|
| P5-AI-001 | FEATURE | P3 | TODO | Capa de explicación de sugerencias del planning engine con LLM |
| P5-AI-002 | FEATURE | P3 | TODO | Recomendaciones asistidas por IA para planificación semanal |
| P5-AI-003 | SECURITY | P3 | TODO | Validación de salida de LLM antes de persistencia |
| P5-AI-004 | SECURITY | P3 | TODO | Flujo de aprobación humana para acciones sugeridas por IA que modifiquen tareas o calendario |
| P5-AI-005 | SECURITY | P3 | TODO | Auditoría de prompts y salidas de IA en decisiones de planificación |
| P5-AI-006 | SECURITY | P3 | TODO | Mitigación de prompt injection e indirect prompt injection |
| P5-AI-007 | FEATURE | P3 | TODO | Análisis de hábitos y detección de sobrecompromiso por IA |

---

## Security Cross-Cutting Items

| ID | Tipo | Prioridad | Estado | Título |
|---|---|---|---|---|
| SEC-001 | SECURITY | P0 | TODO | Configurar CORS restrictivo en backend |
| SEC-002 | SECURITY | P0 | TODO | Configurar Helmet.js para secure headers en NestJS |
| SEC-003 | SECURITY | P0 | TODO | Validación de input en todos los DTOs con class-validator |
| SEC-004 | SECURITY | P0 | TODO | Output encoding en frontend (React por defecto, auditar usos de dangerouslySetInnerHTML) |
| SEC-005 | SECURITY | P0 | TODO | Protección contra SQL injection mediante ORM parametrizado (TypeORM/Prisma) |
| SEC-006 | SECURITY | P1 | TODO | Manejo de errores seguro: no exponer stack traces ni detalles internos en respuestas de producción |
| SEC-007 | SECURITY | P1 | TODO | Secrets gestionados fuera del código fuente (variables de entorno, Secrets Manager en AWS) |
| SEC-008 | INFRA | P1 | TODO | API versioning desde el inicio: `/api/v1/` (decisión de presentación/arquitectura; listada aquí por impacto en superficie de ataque) |
| SEC-009 | SECURITY | P1 | TODO | Throttling global en NestJS (ThrottlerModule) |

---

## Definition of Done - Checklist por Feature

Antes de marcar una feature como `DONE`, verificar:

- [ ] Contratos tipados (DTO, interfaces de dominio)
- [ ] Validación de input en backend
- [ ] Validación en frontend cuando aplica
- [ ] Unit tests para lógica de negocio
- [ ] Integration tests cuando hay persistencia o APIs externas
- [ ] Controles OWASP aplicados
- [ ] Sin secrets ni datos sensibles en logs
- [ ] Observable (logs estructurados con correlation ID)
- [ ] Funciona en desktop y mobile (para features de frontend)
- [ ] Lint, type-check y build pasan

---

## Estado de Fases

| Phase | Estado | Items | P0 | P1 | P2 | P3 | DONE |
|---|---|---|---|---|---|---|---|
| Phase 1 - Foundation | ⏳ TODO | 67 | 22 | 39 | 6 | 0 | 0 |
| Phase 2 - Planning MVP | ✅ DONE | 28 | 17 | 11 | 0 | 0 | 28 |
| Phase 3 - Google Calendar | ✅ DONE | 24 | 13 | 11 | 0 | 0 | 24 |
| Phase 4 - Analytics and Support | ⏳ TODO | 18 | 0 | 7 | 11 | 0 | 0 |
| Phase 5 - AI-Ready Evolution | ℹ️ MVP | 7 | 0 | 0 | 0 | 7 | 0 |
| Security Cross-Cutting | 🔄 Parcial | 9 | 5 | 4 | 0 | 0 | 3 |
| **MVP Total** | **2/4** | **153** | **57** | **72** | **17** | **7** | **55** |

## Progreso General

```
████████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░ 36% (55/153 items completados)

Phase 1: 0% (0/67) ⏳
Phase 2: 100% (28/28) ✅
Phase 3: 100% (24/24) ✅
Phase 4: 0% (0/18) ⏳
Security: 33% (3/9) 🔄
```
