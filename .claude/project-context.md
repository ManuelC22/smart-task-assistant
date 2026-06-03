# Project Context - Task Assistant SaaS

## 1. Product Vision

The product is a SaaS task assistant designed to help users organize daily, weekly, and monthly activities by priority, life-area balance, time availability, and work schedule type.

The application must help people plan personal and work tasks while protecting time for:

- Work
- Study
- Rest
- Leisure
- Social life
- Exercise or sport
- Personal responsibilities

The MVP must use deterministic intelligent rules for planning and prioritization. The architecture must remain prepared to progressively integrate AI capabilities later without coupling the core planning logic to an LLM provider.

## 2. Product Type

- Product model: SaaS
- Initial target: individual users with different work schedule patterns
- Future evolution: multi-tenant SaaS with plans, organizations, analytics, and AI-assisted recommendations
- Initial assistant model: rules-based intelligent assistant
- Future assistant model: hybrid planning engine with AI recommendations and human approval

## 3. Confirmed Stack

```text
Frontend: React + TypeScript + Vite + TanStack Router
Backend: NestJS + TypeScript
Database: PostgreSQL
Authentication: JWT + Refresh Tokens
External Calendar: Google Calendar
Infrastructure Target: AWS
Delivery Model: Web responsive for desktop and mobile
```

## 4. Supported User Schedule Profiles

The system must support at least these schedule profiles:

| Profile | Description | Planning Considerations |
|---|---|---|
| `weekday_9h` | Works 9 hours per day from Monday to Friday | Protect work blocks; prioritize exercise early morning or evening; push leisure and extended rest to weekends |
| `monday_saturday_7h_8h` | Works 7 or 8 hours per day from Monday to Saturday | Use shorter daily personal blocks; prioritize rest and social life on Saturday evening and Sunday |
| `independent_flexible` | Does not follow a fixed schedule | Plan by availability windows, energy level, deadlines, and target balance percentages |

## 5. Core Product Capabilities

### 5.1 Task Management

Users must be able to:

- Create, update, complete, postpone, cancel, and delete tasks.
- Assign tasks to life-area categories.
- Define estimated duration.
- Define deadline.
- Define priority.
- Define flexibility level.
- Define preferred time window.
- Define recurrence.
- Define whether the task can be split.
- Define minimum focus block duration.

### 5.2 Life-Area Balance

The application must calculate and display the percentage distribution of planned and completed tasks by category:

- Work
- Study
- Rest
- Leisure
- Social
- Exercise
- Personal

The user must be able to configure desired target percentages according to their current life priorities.

Example:

```json
{
  "work": 45,
  "study": 15,
  "rest": 15,
  "exercise": 10,
  "social": 10,
  "leisure": 5
}
```

The sum of target percentages must be validated to avoid inconsistent planning.

### 5.3 Intelligent Rules-Based Planning

The MVP must include deterministic rules such as:

- Exercise is recommended early morning, late afternoon, or evening.
- Deep work and study are recommended in high-energy windows.
- Leisure and extended rest are recommended during weekends or holidays when possible.
- High-priority work tasks must be placed before low-priority flexible tasks.
- Tasks with deadlines must receive priority escalation as the deadline approaches.
- Social and leisure blocks must not be fully removed when work overload exists.
- Rest must be protected to avoid unrealistic planning.
- Tasks must not be scheduled outside user availability unless explicitly allowed.
- Calendar conflicts must be avoided.
- Google Calendar busy blocks must be respected.

### 5.4 Calendar View

The application must show:

- Daily calendar.
- Weekly calendar.
- Monthly calendar.
- Task priority indicators.
- Category indicators.
- Conflicts.
- Suggested blocks.
- Completed tasks.
- Postponed tasks.
- Google Calendar imported events.

### 5.5 Google Calendar Integration

The MVP must integrate with Google Calendar to:

- Connect a Google account through OAuth 2.0.
- Read user calendar events.
- Detect busy blocks.
- Optionally create planned task blocks in Google Calendar.
- Handle token refresh securely.
- Allow users to disconnect integration.

Security requirements:

- Do not store Google credentials in plaintext.
- Encrypt external provider tokens at rest.
- Request minimum required scopes.
- Allow token revocation.
- Avoid logging OAuth tokens or event details containing sensitive data.

### 5.6 Authentication and User Preferences

The MVP must include:

- User registration.
- Login.
- Refresh token flow.
- Password recovery.
- User profile.
- Work schedule profile.
- Availability windows.
- Preferred planning rules.
- Target life-area percentages.
- Google Calendar connection state.

## 6. Recommended Domain Model

### 6.1 Main Entities

```text
User
UserProfile
WorkScheduleProfile
AvailabilityWindow
Task
TaskCategory
TaskPriority
TaskScheduleBlock
LifeAreaTarget
PlanningRun
PlanningRule
CalendarIntegration
ExternalCalendarEvent
RefreshToken
AuditLog
```

### 6.2 Suggested Bounded Contexts

| Bounded Context | Responsibility |
|---|---|
| Identity and Access | Registration, login, refresh tokens, password recovery, user sessions |
| User Preferences | Profile, schedule type, availability, life-area targets |
| Task Management | CRUD, categorization, priorities, recurrence, task lifecycle |
| Planning Engine | Rules-based scheduling, conflict detection, prioritization, suggestions |
| Calendar Integration | Google Calendar OAuth, event sync, busy blocks, provider tokens |
| Analytics | Category percentages, completion rates, balance indicators, planning trends |
| Notifications | Reminders, missed tasks, planning suggestions, future push/email notifications |
| Support and Audit | Audit logs, troubleshooting, support-safe diagnostics |

## 7. Planning Engine Rules

### 7.1 Priority Score

The backend must calculate a deterministic `priorityScore` using weighted factors.

Recommended factors:

| Factor | Weight Direction |
|---|---|
| Explicit priority | Higher priority increases score |
| Deadline proximity | Closer deadline increases score |
| Category target deficit | Underrepresented life area increases score |
| Estimated duration | Easier-to-fit tasks may be scheduled earlier in fragmented windows |
| Flexibility | Less flexible tasks get stronger placement preference |
| Energy match | Task type aligned with energy window increases score |
| Recurrence importance | Healthy routines receive protected placement |

### 7.2 Suggested Priority Formula

```text
priorityScore =
  explicitPriorityWeight +
  deadlineUrgencyWeight +
  categoryBalanceWeight +
  energyFitWeight +
  flexibilityWeight +
  recurrenceWeight -
  conflictPenalty
```

The formula must be versioned and configurable from backend constants or database configuration. Avoid hardcoding business rules across controllers.

### 7.3 Scheduling Constraints

The planning engine must enforce:

- No overlap with fixed work blocks.
- No overlap with Google Calendar busy events.
- No overlap with existing planned tasks unless user allows replacement.
- Respect sleep/rest configuration.
- Respect minimum block duration.
- Respect task splitting configuration.
- Respect unavailable days and holidays when configured.
- Preserve minimum weekly time for rest, exercise, and social life.

## 8. Architecture Decision

Use a modular monolith backend in NestJS for the MVP, with strong internal module boundaries aligned to bounded contexts.

Rationale:

- Lower operational complexity than microservices.
- Faster delivery for SaaS MVP.
- Easier consistency for planning and task scheduling.
- Clear path to extract services later if scale or team topology requires it.

The frontend must be modular by feature and aligned to product capabilities.

## 9. Backend Architecture

Recommended backend architecture:

```text
src/
  modules/
    identity/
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
```

Use Clean Architecture principles inside critical modules:

```text
domain -> application -> infrastructure/presentation
```

Rules:

- Domain must not depend on NestJS decorators.
- Use cases must orchestrate business rules.
- Controllers must not contain business logic.
- Repositories must be abstractions at application/domain boundary.
- Infrastructure must implement database and external provider adapters.
- Planning rules must be independently testable.

## 10. Frontend Architecture

Recommended frontend architecture:

```text
src/
  app/
    router/
    providers/
    layouts/
  features/
    auth/
    onboarding/
    tasks/
    planning-calendar/
    life-balance/
    google-calendar/
    settings/
    support/
  shared/
    components/
    hooks/
    utils/
    api/
    domain/
    validation/
```

Rules:

- Use feature-first structure.
- Keep UI components separated from domain logic.
- Use typed API contracts.
- Validate forms at the boundary.
- Avoid storing sensitive tokens in browser storage.
- Use responsive design from the first iteration.

## 11. Security Requirements

The system must apply OWASP Top 10 controls:

- Strong authentication and authorization.
- Password hashing with a secure algorithm.
- Refresh token rotation.
- Token reuse detection.
- CSRF mitigation if cookies are used.
- Input validation in frontend and backend.
- Output encoding in frontend.
- Rate limiting for authentication endpoints.
- Secure CORS policy.
- Secure headers.
- Protection against SQL injection through parameterized access.
- Protection against XSS.
- Secure error handling.
- Secure logging without sensitive data.
- Secrets managed outside source code.
- Dependency scanning.

For future AI capabilities, apply OWASP Top 10 for LLM Applications:

- Prompt injection mitigation.
- Sensitive information disclosure prevention.
- Tool permission boundaries.
- Human approval for risky actions.
- Output validation.
- Source trust hierarchy.
- Auditability of AI-assisted decisions.

## 12. Observability Requirements

The backend must include:

- Structured logs.
- Correlation IDs.
- Request tracing readiness.
- Metrics for planning runs.
- Metrics for Google Calendar sync.
- Authentication failure metrics.
- Error rate metrics.
- Latency p95/p99 tracking.

Recommended business metrics:

- Task completion rate.
- Planned vs completed time by category.
- Balance target deviation.
- Calendar conflict rate.
- Rescheduled task rate.
- Missed task rate.
- Planning engine success rate.

## 13. Initial MVP Scope

### Included

- SaaS authentication.
- User profile.
- Work schedule configuration.
- Availability windows.
- Task CRUD.
- Task priority and category.
- Life-area target percentages.
- Rules-based planning engine.
- Daily and weekly calendar views.
- Google Calendar OAuth integration.
- Busy block sync.
- Basic analytics by category.
- Responsive UI.
- Backend API.
- PostgreSQL persistence.
- Security baseline.

### Deferred

- Native mobile app.
- Payments.
- Organizations and teams.
- Advanced AI recommendations.
- Full holiday engine by country.
- Complex recurrence engine.
- Offline-first mode.
- Public marketplace integrations.

## 14. AI Evolution Path

The MVP must not depend on AI to work.

Recommended phases:

| Phase | Capability |
|---|---|
| Phase 1 | Rules-based scheduling and analytics |
| Phase 2 | AI-generated explanations for planning suggestions |
| Phase 3 | AI-assisted weekly planning recommendations |
| Phase 4 | AI habit analysis and overcommitment detection |
| Phase 5 | Agentic support with strict human approval and tool limits |

## 15. Quality Gates

Required checks:

- Unit tests for planning rules.
- Integration tests for auth and task APIs.
- Contract tests for frontend/backend DTOs.
- Acceptance tests for core user flows.
- Security tests for auth flows.
- Dependency vulnerability scanning.
- Secret scanning.
- SAST.
- Linting.
- Type checking.
- Build validation.

## 16. Key Architectural Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Planning rules become scattered | High maintenance cost | Centralize rules in planning module/domain services |
| Calendar OAuth token leakage | Account compromise | Encrypt tokens, least scopes, secure logs, token revocation |
| Overplanning unrealistic schedules | Poor user trust | Protect rest, add capacity checks, surface conflicts |
| SaaS auth implemented weakly | Account takeover | Refresh rotation, rate limiting, secure password recovery |
| Frontend stores sensitive tokens insecurely | Session compromise | Prefer secure httpOnly cookies or strict token handling strategy |
| Future AI features bypass safety | Data leakage or unsafe actions | Tool boundaries, output validation, audit, human approval |

## 17. Definition of Done

A feature is done only when:

- It has typed contracts.
- It has backend validation.
- It has frontend validation.
- It has unit tests for business logic.
- It has integration tests when persistence or external APIs are involved.
- It respects OWASP controls.
- It does not expose secrets or sensitive data in logs.
- It is observable.
- It works on desktop and mobile.
- It is documented for support.
