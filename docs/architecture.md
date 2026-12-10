# Architecture and development rules

Footballer+ is an amateur futsal platform. The user uses a React web app. That app talks to a NestJS REST API. The API persists in PostgreSQL. The product has four roles: player (`PLAYER`), coach (`COACH`), competition organizer (`COMPETITION_ORGANIZER`), and platform administrator (`PLATFORM_ADMIN`).

This document describes how the code is organized and which rules an agent must follow. It does not replace the product specs in `specs/`.

## Workspace

```
footballer-api/          NestJS + TypeORM API
footballer-ui/           React app (production)
footballer-ui-lovable/   visual reference. Not production code
shared-specs/            product specs (copy in docs/specs)
docs/                    this documentation
```

- API changes stay in `footballer-api`.
- UI changes stay in `footballer-ui`.
- Do not edit files in `footballer-ui-lovable`.
- Do not refactor code outside the task.
- Do not invent product behavior. If the spec does not cover the case, stop and ask.

## System view

```
browser (footballer-ui, Vite)
        |  HTTP JSON, /api prefix, JWT in the Authorization header
        v
footballer-api (NestJS)
        |  TypeORM, synchronize: false
        v
PostgreSQL (Supabase in production)
```

The UI is a SPA. Deep links depend on a rewrite to `index.html` on the host (Vercel). The API starts from the compiled build (`npm run build` and `start:prod`), not from the Nest compiler at runtime.

Authentication is JWT. The client stores the session and sends `accessToken`. Protected routes use guards. Authorization is by role and by resource ownership: an organizer finalizes only matches from their own tournament; a coach administers only their own team.

## Backend

### Module layout

```
footballer-api/src/modules/<domain>/
  use-cases/
  dto/
  repositories/
  entities/
  mappers/
  enums/
  <domain>.service.ts
  <domain>.controller.ts
  <domain>.module.ts
```

One module per main domain (user, team, tournament, match, feed, and so on). One controller for the main route. Input DTOs validated with `class-validator`. Simple output types. Mappers turn an entity into a DTO. The entity does not leak to the client.

### The use case owns the business rule

- Every business rule lives in a use case.
- File name: `<action>-<entity>.usecase.ts`.
- The class exposes `execute()` (or `executeByUserId` when the action is authenticated).
- One use case, one responsibility.
- The service is thin: it only forwards to the use case.
- The controller only handles HTTP: route, status, DTO, authenticated user.
- The entity has no business logic.
- The repository only accesses the database.

Real examples: `finalize-match-as-organizer.usecase.ts`, `generate-league-fixtures.usecase.ts`, `finish-tournament-as-organizer.usecase.ts`.

Anti-patterns:

- business logic in the service
- business logic in the controller
- business logic in the entity
- a large function that mixes validation, persistence, and side effects

### Request flow

1. A guard authenticates and, when relevant, checks the role.
2. The pipe validates the DTO.
3. The controller calls the service.
4. The service calls the use case.
5. The use case applies the rule, uses repositories, and returns a result.
6. The mapper produces the output DTO.

Expected domain errors use Nest HTTP exceptions (`BadRequestException`, `ForbiddenException`, `NotFoundException`, `ConflictException`). An unexpected exception goes to the global handler. Do not swallow an error just to return `null`.

### Match finalization

`FinalizeMatchAsOrganizerUseCase` is the critical point of the system. Score, per-player stats, events, pending coach evaluations, and the derived effects run in the same TypeORM transaction (`dataSource.transaction`). If one step fails, nothing is stored.

The operation is idempotent: resending the same body for a match that is already `FINISHED` does not duplicate rows. A body that differs from what was stored returns `409 Conflict`. Only a `CREATED` match can be finalized the first time. There is at most one MVP per match sheet. Goal and card events must match the totals on the sheet.

When adding an effect of a finished match (feed, achievement, award), plug it into the existing transactional flow. Do not write that effect outside the transaction.

### Persistence

- `DATABASE_URL` points at Postgres.
- `synchronize: false`. The schema does not follow the entity by itself.
- A schema change means editing the entity and generating a migration in `src/migrations/`. Review the SQL before committing.
- Commands: `npm run migration:run`, `npm run migration:revert`, `npm run migration:generate -- src/migrations/DescribeYourChange`.
- DDL on Supabase uses the direct connection (port 5432). The pooler (port 6543) serves the app and often fails on `ALTER TABLE`.
- Tables, enums, and invariants: `database.md`.

### Tests (API)

Jest, `*.spec.ts` files next to the code.

- Arrange, Act, Assert.
- Variable names: `inputX`, `mockX`, `actualX`, `expectedX`.
- Unit-test the public function of the use case, with doubles for its dependencies.
- Do not couple the test to a real database, except the e2e suite (`npm run test:e2e`).

### TypeScript style (API)

- Code and names in English.
- Explicit parameter and return types. No `any`.
- PascalCase for classes, camelCase for functions and variables, kebab-case for files.
- Booleans are verbs: `isLoading`, `hasError`, `canDelete`.
- Short functions, one purpose, early return instead of nesting.
- Several parameters become one typed object.
- `readonly` for data that does not change.
- One export per file.
- Constants instead of magic numbers.
- SOLID. Composition over inheritance. Small classes.

## Frontend

### Layout

```
footballer-ui/src/
  core/        http client, auth, query client, config. No business rules.
  shared/      domain-agnostic UI and utilities (wrapped Radix, buttons, feedback).
  modules/     one directory per feature (discover, team, tournament, feed, profile, ...)
    components/
    hooks/
    pages/
    queries/
    services/
    types/
```

Each module is self-contained. `shared` does not know the domain. `core` does not know product rules. Cross-module imports follow the edges already documented in `footballer-ui/docs/architecture-dependencies.md`. Do not add a new cycle.

### Where logic lives

- A function component only renders. No `fetch`, no business math in JSX.
- HTTP calls live in the module service, through `core/api` (`httpClient`). The component does not call the API.
- A hook (`useX`) encapsulates state and orchestration. A hook does not return JSX.
- Server state (API data) uses TanStack Query in `modules/<feature>/queries/`.
- Manual global state is only for auth, session, and config. Do not use Redux to cache API responses.
- Screen-only state (dialog, tab, draft) stays local.

### UI

- Strict TypeScript. Prefer `type` over `interface`. No `any`.
- Props, state, parameters, and returns are typed.
- Mobile first, and the layout must work on desktop.
- Tailwind for styling. Avoid loose CSS and inline `style`.
- Accessible primitives come from Radix, wrapped in `shared/components/ui`. Do not leak a Radix primitive into module rules. Do not break accessibility behavior.
- Every screen that loads data handles loading, error, and empty.
- A component stays around 150 lines. If it is longer and hard to read, split it.
- Files and folders are kebab-case. Components are PascalCase. A hook starts with `use`.

### Lovable

Before designing a new screen, look at `footballer-ui-lovable` (after `git pull`) for a similar layout or interaction. Adapt the pattern to the `footballer-ui` architecture. Do not copy the file tree. Do not implement production rules inside Lovable. If there is no reference, say so and build the screen in `footballer-ui`.

## Feature workflow

1. Read the spec in `docs/specs/` (or `shared-specs/`).
2. Read the rules in this file and, if there is new data, `database.md`.
3. Describe the plan: API impact, UI impact, edge cases, Lovable reference, responsive behavior.
4. Wait for explicit approval before coding when the task was asked as planning.
5. Implement the backend in the use-case pattern.
6. Implement the frontend with loading, error, and empty states.
7. Check that the API contract and the client types match.
8. Do not leave an unrelated file modified.

## Do not

- Put a business rule outside a use case.
- Turn on `synchronize: true`, or change a column without a migration.
- Expose `password` or internal entity data on a DTO.
- Call the API inside a React component.
- Edit `footballer-ui-lovable`.
- Mix frontend and backend in the same file or the same package.
- Add an abstraction "for later" without a current use case.
- Rename a Postgres enum "to look nicer". The labels match the type already migrated. `TournamentStatus.CANCELED` has one L. `MatchStatus.CANCELLED` has two. Both are correct.
