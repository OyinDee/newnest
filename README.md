# newnest

NestJS 12 REST API starter with PostgreSQL (TypeORM), JWT auth, validation, Swagger, and a health check.

## Quick start

```bash
npm install
docker compose up -d        # Postgres 16 on host port 55432 (5432/5433 were already in use)
npm run start:dev
```

- API base: `http://localhost:3000/api`
- Swagger docs: `http://localhost:3000/docs`
- Health check: `GET http://localhost:3000/api/health`

Copy `.env.example` to `.env` on a fresh clone. `DB_SYNCHRONIZE=true` is for development only; set it to `false` in production and use migrations.

## Scripts

| Command | What it does |
|---|---|
| `npm run start:dev` | Dev server with hot reload |
| `npm run build` | Compile to `dist/` |
| `npm run start:prod` | Run compiled build |
| `npm run lint` | oxlint type-aware check |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | E2E tests (needs Postgres running) |
| `node scripts/verify-api.mjs` | Live smoke test against a running server |

## Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | Public | Status + database reachability |
| POST | `/api/auth/register` | Public | Create account, returns JWT |
| POST | `/api/auth/login` | Public | Log in, returns JWT |
| GET | `/api/auth/me` | Bearer | Current user |
| POST | `/api/users` | Bearer | Create user |
| GET | `/api/users` | Bearer | List users |
| GET | `/api/users/:id` | Bearer | Get user |
| PATCH | `/api/users/:id` | Bearer | Update user |
| DELETE | `/api/users/:id` | Bearer | Delete user (204) |

Send `Authorization: Bearer <accessToken>`.

## Project structure

```
src/
  main.ts                     Bootstrap, global prefix/validation/filter, Swagger
  app.module.ts               Root module wiring config, DB, and features
  config/env.validation.ts    Joi schema for environment variables
  database/database.module.ts TypeORM Postgres connection (async, from env)
  common/filters/             Global JSON exception filter
  health/                     GET /api/health
  auth/                       register/login/me, JWT guard, DTOs
  users/                      User entity, CRUD controller/service, DTOs
test/                         E2E tests
scripts/verify-api.mjs        End-to-end request checks
docker-compose.yml            Postgres container
```

## Adding a new resource

```bash
nest g resource <name>
```

Keep entities under `src/<feature>/entities/`, DTOs under `src/<feature>/dto/`, and register the module in `AppModule`. Remember to use `.js` extensions on relative imports (the project uses ESM).

## Environment variables

See `.env.example`. Key ones: `PORT`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SYNCHRONIZE`, `DB_SSL`, `JWT_SECRET`, `JWT_EXPIRES_IN`. Startup fails fast if required values are missing.

## Notes

- The Nest CLI scaffold added `.agents/`, `.claude/` skill folders, `AGENTS.md`, and `CLAUDE.md` for coding-agent guidance. Remove them if you do not want them.
- `@nestjs/observe` is installed from the scaffold but not wired in — remove it from `package.json` if you do not plan to use it.
