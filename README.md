# FM Simulator — Poultry

A standalone poultry-only virtual farm simulator built as one TypeScript application. Fastify owns authentication and the API, serves the production React application, and persists data in its own PostgreSQL database through Prisma. Phaser provides the desktop movement sandbox. No other business service is required to run it.

## Included in this version

- Provisioned accounts with Argon2id passwords, opaque database sessions, login throttling, logout, and session rotation.
- One account mapped to one poultry farm.
- Account, email, and password settings.
- Modular top-down farm-keeper customization with a shared preview/game renderer.
- A keyboard-controlled Phaser poultry-yard sandbox.
- Poultry flock, feed, daily mortality/feed, and egg-harvest database models owned by this application.
- No farm activity API or activity UI yet.

Aquaculture, public registration, multiplayer, mobile controls, farm layout design, inventory, and production workflows are intentionally excluded.

## Requirements

- Node.js 24 LTS
- pnpm 10+
- PostgreSQL 17+

## Local setup

```bash
cp .env.example .env
pnpm install
createdb fm_simulator_poultry
pnpm db:deploy
pnpm account:create
pnpm dev
```

Open <http://localhost:5173>. The Vite development server proxies `/api`, `/health`, and `/docs` to Fastify on port 3000.

`pnpm account:create` prompts for the account, farm, and password, then creates the farm, account, and starter character in one transaction. Password input is prompted rather than accepted as a command-line flag, although standard terminal input remains visible.

## Production

```bash
pnpm build
pnpm db:deploy
NODE_ENV=production APP_ORIGIN=https://simulator.example.com pnpm start
```

The production process listens on `PORT` and serves the API, OpenAPI UI, and compiled web/game assets from the same Fastify process. Its PostgreSQL database is the only separate runtime component.

The supplied Dockerfile builds and runs the same single application process. `compose.yaml` provides PostgreSQL for local development.

## Commands

| Command                     | Purpose                                                      |
| --------------------------- | ------------------------------------------------------------ |
| `pnpm dev`                  | Run Fastify and Vite development watchers.                   |
| `pnpm build`                | Generate Prisma Client and build the web and server bundles. |
| `pnpm check`                | Run lint, TypeScript, unit/API tests, and production build.  |
| `pnpm test:e2e`             | Run Playwright browser coverage after building.              |
| `pnpm db:migrate`           | Create/apply a development migration.                        |
| `pnpm db:deploy`            | Apply committed migrations.                                  |
| `pnpm account:create`       | Provision a farm owner account and default character.        |
| `pnpm account:create:built` | Provision an account from a built production artifact.       |

## API

- `POST /api/v1/auth/login`
- `POST /api/v1/auth/logout`
- `GET /api/v1/auth/me`
- `PATCH /api/v1/account`
- `PUT /api/v1/account/password`
- `GET /api/v1/character`
- `PUT /api/v1/character`
- `GET /health/live`
- `GET /health/ready`
- `GET /docs`

Successful JSON responses use `{ "data": ... }`. Errors use `code`, `detail`, and optional field-specific `errors`.

## Database scope

The initial migration creates authentication, farm, character, poultry flock, feed type, daily record, feed usage, and egg harvest tables. Egg classifications are stored as `UTUH`, `PECAH`, and `REJECT`. Tenant IDs and composite foreign keys prevent data from being connected across farms.

The daily-activity tables are schema groundwork only. This service deliberately exposes no routes or screens for creating or modifying those records in this version.

## License

Copyright (c) 2026 Bagus Pribadi. Released under the [MIT License](LICENSE)
