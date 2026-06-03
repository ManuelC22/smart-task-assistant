# Smart Task Assistant - Claude Code Instructions
## Product Context
This project is a SaaS application for intelligent task organization.
The MVP uses deterministic smart rules, not generative AI, to schedule user 
tasks based on:- Priority.- Task category.- Available time.- Work schedule.
4
- User-defined life balance percentages.- Calendar availability.
## Technical Stack- Frontend: React, TypeScript, Vite, TanStack Router.- Backend: NestJS, TypeScript.- Database: PostgreSQL.- Authentication: JWT and Refresh Tokens.- Calendar integration: Google Calendar.
## Architecture Rules- Use Clean Architecture.- Use Modular Monolith for the MVP.- Keep domain logic independent from frameworks.- Do not place business logic in controllers.- Do not expose persistence entities directly through APIs.- Use DTOs and validation.- Apply dependency inversion.- All backend code must follow Clean Architecture: organize code in layers (Domain, Application, Infrastructure, Presentation) with dependencies pointing inward only.- Do not use microservices in the MVP; the architecture must remain a Modular Monolith.
## Security Rules
## Development Rules- Apply OWASP Top 10.- Never hardcode secrets.- Never log access tokens, refresh tokens, passwords or authorization headers.- Validate all external input.- Use secure error handling.- Apply authorization checks in use cases.- Protect Google Calendar tokens.- Use least privilege for external integrations.- Use pnpm.- Use explicit TypeScript types.- Avoid `any`.- Add tests for business rules.- Run lint, test and build before considering a task complete.