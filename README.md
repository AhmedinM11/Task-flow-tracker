# TaskFlow Lite

TaskFlow Lite is a minimal personal task management application. This repository is an npm-workspace monorepo with a React + TypeScript + Vite client and an Express 5 + TypeScript server. In production, Express serves both the API and the built frontend from one origin.

## Requirements

- Node.js 20.19+ or 22.12+
- npm 10+

## Setup

From the repository root, install dependencies:

```sh
npm install
```

Copy `server/.env.example` to `server/.env` and set `DATABASE_URL` to the PostgreSQL connection string for your local or development database. The backend loads this file when started from the repository root. The server applies pending SQL migrations before it begins listening, so use a database you intend to initialize. Do not commit `.env` files.

## Development

Start the frontend and backend in separate terminals from the repository root.

Terminal 1:

```sh
npm run dev:client
```

Terminal 2:

```sh
npm run dev:server
```

The frontend is available at <http://localhost:5173>. The backend health check is <http://localhost:3000/healthz> and returns `{"status":"ok"}`. Vite proxies `/api` and `/healthz` to the backend.

The server requires `DATABASE_URL` and applies pending SQL migrations before listening. Run it only against the intended development database.

## Checks and build

```sh
npm run typecheck
npm run build
```

## Production build and startup

From the repository root, build both applications and start the Express server in production mode:

```sh
npm run build
NODE_ENV=production npm start
```

The server listens on `PORT` (default `3000`), serves the built client from `client/dist`, and serves API requests under `/api`. Set `DATABASE_URL` and `NODE_ENV=production` in the server environment. The database URL must point to the intended PostgreSQL database and have permission to create migration objects.

For a simple Render deployment, use the repository root as the service root, `npm install` as the build dependency install step, `npm run build` as the build command, and `npm start` as the start command. Configure `NODE_ENV=production`, `DATABASE_URL`, and optionally `PORT` in Render. Use a Neon PostgreSQL connection URL with TLS enabled. Express serves the UI and API on the same origin, so no CORS configuration or frontend API URL is needed. Starting the server applies pending migrations.

## Workspace layout

```text
client/   React, TypeScript, Vite, and CSS frontend
server/   Express 5, TypeScript, environment configuration, and health check
docs/     Product and engineering documentation
```

Authentication and user ownership are not included. Anyone who can reach a public deployment can access and change the shared task list, so do not store sensitive information.
