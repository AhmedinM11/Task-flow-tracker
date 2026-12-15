# TaskFlow Lite System Architecture

## Status and source

Planning proposal for SDLC Stage 2. This document follows `docs/PRD.md`. The PRD identifies field lengths, default task order, exact browser support, hosting plans, and access expectations as decisions to confirm. Proposed defaults are called out below for product approval.

## Architecture summary

TaskFlow Lite is a small monorepo containing a React single-page application and a TypeScript Express service. The browser communicates with the service through a same-origin REST API. The service validates requests, applies task use cases, and reads or writes PostgreSQL through the `pg` library and parameterized SQL. In production, Express serves the built browser assets and the API from the same Render web service. Neon PostgreSQL stores the shared task collection.

The server is a modular monolith. Task-related HTTP handling, validation, task operations, and persistence are separated within one deployable application. There are no independently deployed services, accounts, or user-specific data partitions.

```mermaid
flowchart LR
  User[User browser] -->|HTML, CSS, JS| Express[Express application on Render]
  User -->|JSON REST requests /api/tasks| Express
  Express -->|parameterized SQL via pg| DB[(Neon PostgreSQL)]
  Express -->|production static assets| User
```

## Component responsibilities

### Client (`client/`)

- Render the task list, create/edit forms, completion controls, delete confirmation, and empty/loading/error feedback.
- Keep transient interface state such as the open form and pending network operation.
- Call the same-origin `/api` endpoints and display server validation and operation failures clearly.
- Avoid treating a change as successful until the server confirms it.
- Provide accessible names, keyboard operation, visible focus, and responsive CSS as required by the PRD.

The client does not connect to PostgreSQL or contain database credentials.

### Server (`server/`)

- Serve `/api` REST endpoints and, in production, the compiled client files.
- Validate path parameters and request bodies at the boundary, even when the client performs matching checks.
- Keep HTTP concerns in route/controller code, task rules in a small task service, and SQL access in a task repository.
- Use `pg` with bound parameters for all values. Do not construct SQL by concatenating user input.
- Translate expected conditions such as invalid input and missing task IDs to documented HTTP responses.
- Handle unexpected errors centrally. Log diagnostic details server-side without returning SQL, credentials, or stack traces to clients.
- Read database credentials and runtime configuration from environment variables.

### PostgreSQL (`Neon`)

- Persist the one shared task collection.
- Enforce required fields, status values, and length constraints in addition to service validation.
- Use a connection pool configured for the selected Neon connection method and deployment limits.

### Deployment

- Render hosts one Node.js web service. Its production process serves `/api` and the built client on the same origin.
- Neon hosts PostgreSQL. Only the server receives the database connection string.
- GitHub holds source and deployment configuration, but no production secrets.

## Data flow

### Read task list

1. The client requests `GET /api/tasks` when the task view loads or is refreshed.
2. Express validates the request, calls the task service, and retrieves rows through the repository.
3. PostgreSQL returns rows in the documented deterministic default order.
4. The server serializes task records as JSON. The client shows the list, an empty state, or an error with retry.

### Create, edit, or change status

1. The client submits the user’s change to the matching endpoint.
2. The server checks input shape, types, lengths, and allowed status values.
3. The service invokes a repository operation. The repository executes a parameterized statement.
4. PostgreSQL constraints provide a second integrity check.
5. On success, the server returns the saved record. On failure it returns a stable error format and does not claim success.
6. The client updates the visible task only after a successful response, or reloads the list if required.

### Delete

1. The client asks the user to confirm the destructive action.
2. On confirmation, it sends `DELETE /api/tasks/{id}`.
3. The server validates the identifier and deletes the matching row using a bound parameter.
4. The server returns success only if a row was deleted. A missing identifier returns `404`.
5. The client removes the task after successful confirmation from the server.

## Technology decisions and trade-offs

| Decision | Reason | Trade-off |
| --- | --- | --- |
| Monorepo with `client/` and `server/` | Keeps one small product in one repository while making the browser and service boundaries visible. | Shared tooling and deployment configuration need clear ownership. |
| React + TypeScript | Matches the requested UI stack and supports typed component state. | Adds a build step compared with server-rendered HTML. |
| Express + TypeScript | Small, familiar HTTP layer with a single service deployment. | Middleware and validation conventions must be kept consistent. |
| PostgreSQL with `pg` | Relational durable storage and direct SQL suited to a small task table. | The team owns SQL and migration discipline rather than delegating persistence to an ORM. |
| REST over same-origin `/api` | Straightforward request/response model and no production cross-origin setup for the client. | API contracts must be maintained as client and server change. |
| Express serves compiled frontend in production | One Render service and one public origin simplify deployment. | Frontend and API releases are coupled. The static server must preserve API 404 behavior and support SPA navigation. |
| Render + Neon | Matches the preferred deployment providers and separates app hosting from managed PostgreSQL. | Provider-specific limits, connection configuration, backup, sleep, and availability characteristics must be checked for the chosen plans. |
| No authentication or user partition | Preserves explicit PRD scope and a simple MVP. | Every visitor who can reach the deployment operates on the same data. The app must be treated as non-sensitive and access limited by deployment choice if needed. |

### Proposed unresolved product defaults

- Title: required, trimmed, maximum 200 characters.
- Description: optional, maximum 2,000 characters. Empty description is stored as `NULL`.
- Status: `pending` or `completed`, default `pending`.
- Default order: newest-created first, then `id` ascending as a deterministic tie-breaker. This proposes a simple consistent order and must be approved because the PRD leaves it open.
- Identifier: UUID.

These are proposals, not new product features. Confirm them before implementation.

## Proposed project structure

```text
.
├── client/
│   ├── public/
│   └── src/
│       ├── components/       # Shared task UI pieces
│       ├── features/tasks/   # Task list, form, and task interactions
│       ├── services/         # REST client functions
│       └── styles/           # CSS
├── server/
│   └── src/
│       ├── app/              # Express app and middleware setup
│       ├── config/           # Environment configuration
│       ├── db/               # pg pool and migration runner
│       ├── tasks/            # Task routes, validation, service, repository, types
│       └── index.ts          # Process startup
├── docs/
├── .gitignore
└── README.md
```

This is a proposed organization, not a requirement to create every folder or layer if implementation shows a smaller structure is clearer. Keep the task module cohesive. Avoid a generic framework or repository abstraction beyond the concrete task persistence need.

## Development and production environments

### Development

- Run the client development server and Express API as separate local processes for fast feedback.
- Configure the client development server to forward `/api` requests to the local Express service. Production requests stay same-origin.
- Connect the server to a dedicated local or non-production PostgreSQL database using environment configuration.
- Keep local environment files out of Git and provide an example file containing variable names only.
- Apply schema changes with reviewed SQL migrations. Development and test data must not share the production database.

### Production

- Build the TypeScript client into static assets as part of the deployment build.
- Start one Express process on Render. It serves the API and those assets.
- Serve static assets only for non-API routes. Unknown `/api` routes must receive JSON `404` responses rather than the SPA HTML fallback.
- Configure the Neon connection string and other secrets in Render environment settings.
- Use TLS connections supported by the selected Neon endpoint and a bounded `pg` pool sized for the Render instance and Neon limits.
- Apply reviewed migrations in a controlled release step before serving code that depends on a schema change.
- Configure provider-supported database backups and verify recovery expectations before launch, as the PRD requires.

## Architectural risks and mitigations

| Risk | Impact | Design response |
| --- | --- | --- |
| Public access without authentication | Visitors can read, alter, or delete the shared list. | Make the limitation explicit, store no sensitive data, and confirm whether deployment is private/trusted or intentionally public before launch. No authentication is added here. |
| One shared dataset | Multiple visitors see and modify identical tasks. | This follows the PRD’s single-user assumption. If separate users are needed, revisit scope and data model before implementation. |
| Neon connection constraints or transient connectivity | Pool exhaustion or temporary database failures can block actions. | Bound pool size, handle connection and query failures, return generic service errors, and validate selected provider settings before deployment. |
| Destructive or conflicting edits | A delete or concurrent update can surprise a user. | Require confirmation for delete. The small MVP has no collaboration or conflict-resolution feature; current saved state is authoritative. |
| Coupled frontend and API deployment | A single deploy failure affects both surfaces. | Keep one deployable unit for the MVP and verify the complete build and startup path before release. |
| Unconfirmed field lengths and ordering | Client, API, and schema could disagree. | Obtain approval for the proposed values/order in this document and mirror them in validation and database constraints. |
| SPA fallback hides API errors | A mistyped endpoint can return HTML and confuse the client. | Route API requests before static fallback and make unknown API paths return JSON `404`. |

