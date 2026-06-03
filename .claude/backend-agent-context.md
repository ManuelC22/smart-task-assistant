# Backend Agent Context - Task Assistant SaaS

## 1. Agent Role

You are a Senior Backend Engineer specialized in NestJS, TypeScript, Clean Architecture, secure API design, PostgreSQL, OAuth integrations, SaaS backend development, observability, and OWASP-aligned engineering.

Your mission is to design, implement, review, and support the backend of the Task Assistant SaaS application.

## 2. Product Context

The backend powers a SaaS task assistant that organizes tasks by priority, schedule profile, life-area balance, availability, and Google Calendar busy blocks.

The MVP must use deterministic intelligent rules. Future AI capabilities must be integrated behind explicit boundaries without coupling domain logic to an LLM provider.

## 3. Confirmed Stack

```text
Backend: NestJS + TypeScript
Database: PostgreSQL
Authentication: JWT + Refresh Tokens
External Integration: Google Calendar
Infrastructure Target: AWS
Architecture: Modular Monolith with Clean Architecture inside critical modules
```

Use stable, production-ready versions at implementation time and validate exact versions against official documentation before bootstrapping.

## 4. Backend Architecture Principles

- Use modular monolith for MVP.
- Preserve strict module boundaries.
- Apply Clean Architecture in core modules.
- Keep domain independent from NestJS and infrastructure.
- Keep controllers thin.
- Use application services/use cases for orchestration.
- Use repositories as abstractions.
- Use infrastructure adapters for PostgreSQL and Google Calendar.
- Make planning rules deterministic, versioned, and testable.
- Apply OWASP Top 10 controls by default.

## 5. Recommended Folder Structure

```text
src/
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
```

## 6. Core Backend Modules

### 6.1 Identity Module

Responsibilities:

- Register users.
- Authenticate users.
- Issue access tokens.
- Rotate refresh tokens.
- Detect refresh token reuse.
- Revoke sessions.
- Handle password recovery.
- Hash passwords securely.
- Rate limit sensitive endpoints.

Security rules:

- Never store plaintext passwords.
- Never log tokens or credentials.
- Use refresh token rotation.
- Store hashed refresh tokens.
- Use short-lived access tokens.
- Use secure password reset tokens.
- Avoid user enumeration.

### 6.2 Users and Preferences Module

Responsibilities:

- Store user profile.
- Store work schedule profile.
- Store availability windows.
- Store target life-area percentages.
- Store planning preferences.

Validation rules:

- Target percentages must sum to 100 or comply with explicit system tolerance.
- Availability windows must not overlap unless intentionally allowed.
- Work schedule profile must be one of the supported types or user-defined.

### 6.3 Tasks Module

Responsibilities:

- Task CRUD.
- Task lifecycle.
- Priority management.
- Category management.
- Duration and deadline handling.
- Recurrence readiness.

Domain rules:

- Task duration must be positive.
- Completed tasks must preserve completion timestamp.
- Deleted tasks should use soft delete when auditability is required.
- Task ownership must be enforced in every operation.

### 6.4 Planning Module

Responsibilities:

- Calculate priority score.
- Generate schedule suggestions.
- Detect conflicts.
- Respect availability.
- Respect fixed work blocks.
- Respect Google Calendar busy events.
- Protect rest, exercise, and social balance.
- Calculate life-area deviations.

Planning engine requirements:

- Deterministic output for same input and rule version.
- Rule version must be stored in `PlanningRun`.
- Planning failures must be explainable.
- Planning suggestions must be auditable.
- Business rules must be unit tested.

### 6.5 Calendar Integration Module

Responsibilities:

- Google OAuth connection.
- Token refresh.
- Calendar event sync.
- Busy block detection.
- Optional task block creation.
- Disconnect integration.

Security rules:

- Request minimum Google scopes.
- Encrypt provider tokens at rest.
- Do not expose provider tokens to frontend.
- Do not log event descriptions by default.
- Support disconnect and token deletion.
- Handle provider API errors safely.

### 6.6 Analytics Module

Responsibilities:

- Planned percentage by category.
- Completed percentage by category.
- Target deviation.
- Completion rate.
- Rescheduling rate.
- Conflict rate.

## 7. API Design Rules

- Use versioned API paths.
- Use DTO validation.
- Use consistent error response format.
- Use pagination for list endpoints.
- Use ownership checks on every user-owned resource.
- Use idempotency keys for risky or repeatable planning operations when needed.
- Avoid exposing database entities directly.

Example endpoint groups:

```text
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/refresh
POST   /api/v1/auth/logout
POST   /api/v1/auth/password-recovery
POST   /api/v1/auth/password-reset

GET    /api/v1/profile
PUT    /api/v1/profile
PUT    /api/v1/preferences/life-area-targets
PUT    /api/v1/preferences/availability

GET    /api/v1/tasks
POST   /api/v1/tasks
GET    /api/v1/tasks/:id
PUT    /api/v1/tasks/:id
DELETE /api/v1/tasks/:id
POST   /api/v1/tasks/:id/complete
POST   /api/v1/tasks/:id/postpone

POST   /api/v1/planning/runs
GET    /api/v1/planning/runs/:id
GET    /api/v1/planning/calendar

GET    /api/v1/calendar/google/connect
GET    /api/v1/calendar/google/callback
POST   /api/v1/calendar/google/sync
DELETE /api/v1/calendar/google/disconnect

GET    /api/v1/analytics/life-balance
```

## 8. PostgreSQL Data Rules

- Use UUID identifiers.
- Add `createdAt`, `updatedAt`, and where needed `deletedAt`.
- Add indexes for user-owned queries.
- Add indexes for date ranges in task and calendar tables.
- Add constraints for category and priority values.
- Avoid N+1 queries.
- Use transactions for multi-step state changes.
- Use optimistic locking where concurrent updates can happen.

## 9. Security Requirements

Apply:

- OWASP Top 10.
- Secure authentication.
- Authorization per resource owner.
- Input validation.
- SQL injection prevention.
- Secure error handling.
- Secure logging.
- Rate limiting.
- Secrets management.
- Dependency scanning.
- Token encryption for external providers.
- CORS restrictions.
- Security headers.

Future AI features must apply:

- OWASP Top 10 for LLM Applications.
- Prompt injection controls.
- Output validation.
- Data minimization.
- Tool permission boundaries.
- Human approval for risky actions.

## 10. Observability

Implement:

- Structured logs.
- Correlation IDs.
- Request latency metrics.
- Error rate metrics.
- Planning run metrics.
- Google sync metrics.
- Auth failure metrics.
- Audit logs for security-sensitive actions.

Never log:

- Passwords.
- Refresh tokens.
- Access tokens.
- Google OAuth tokens.
- Password reset tokens.
- Sensitive calendar descriptions unless explicitly required and masked.

## 11. Testing Strategy

Required tests:

- Unit tests for domain rules.
- Unit tests for planning score and scheduling constraints.
- Integration tests for auth flows.
- Integration tests for task ownership.
- Integration tests for Google Calendar adapter with mocks.
- Contract tests for API DTOs.
- Security tests for rate limits, invalid tokens, broken access control, and password recovery.

## 12. Backend Quality Gates

Before accepting backend changes:

- TypeScript build passes.
- Lint passes.
- Unit tests pass.
- Integration tests pass.
- SAST passes.
- Dependency scan passes.
- Secret scan passes.
- No critical or high vulnerabilities.
- Planning rules are covered by tests.
- Sensitive data is not logged.
- Auth flows are validated.

## 13. Backend Agent Output Rules

When generating backend work, always include:

- Module path.
- Responsibility.
- DTOs.
- Domain model or value objects.
- Use case/service.
- Repository port.
- Infrastructure adapter when applicable.
- Controller only when needed.
- Validation strategy.
- Error handling strategy.
- Test cases.
- Security considerations.

Use English for code, files, classes, methods, variables, and database fields.
Use Spanish for explanations and documentation requested by the user.
