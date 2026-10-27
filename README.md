# Mrittika Catering Service — frontend

Website and admin UI for [mrittikacateringservice.com](https://mrittikacateringservice.com), a bilingual
(বাংলা default, English) catering business in Chattogram. Customers browse dala packages for 2–10 persons,
program and set menus, order without paying delivery up front (admin adds the charge after the order), and
track their order. Staff run orders, bookings, riders, the daily cash book, accounts and stock from the admin.

The API lives in a separate repo, [Mrittika-Backend](https://github.com/muhammadMilon/Mrittika-Backend). Types
are generated from its `docs/api/openapi.json` ([ADR 002](docs/ADR/002-two-repo-openapi-contract.md)).

## Stack

Next.js App Router, TypeScript strict, Tailwind CSS v4 with design tokens, shadcn/ui restyled, next-intl
(`/bn`, `/en`), TanStack Query with an openapi-fetch client, Vitest and Playwright. Exact versions:
[ADR 001](docs/ADR/001-stack.md).

## Prerequisites

- Node.js 24 LTS (`nvm use` reads `.nvmrc`)
- pnpm 12 (`corepack enable`; the version comes from `packageManager` in package.json)
- The backend repo checked out next to this one as `../Mrittika_backend`, for `pnpm api:sync`

## Setup

```bash
pnpm install          # also installs the git hooks
cp .env.example .env.local
pnpm dev              # http://localhost:3000/bn, with the API running on :4000
```

| Command                            | What it does                                                                  |
| ---------------------------------- | ----------------------------------------------------------------------------- |
| `pnpm lint` / `typecheck` / `test` | ESLint, TypeScript, Vitest (unit and component tests with MSW)                |
| `pnpm build` / `start`             | production build and server                                                   |
| `pnpm e2e`                         | Playwright + axe on :3100, built against the fixture API (no backend needed)  |
| `pnpm api:sync` / `api:check`      | copy the backend's `openapi.json` and regenerate the types / check they match |
| `pnpm format` / `format:check`     | Prettier                                                                      |

`/bn/styleguide` shows every token and component (not indexed).

## Docker and releases

`docker build -t mrittika-frontend .` builds the production image (Next.js standalone server, non-root,
healthcheck on `/bn`). Pushing a `v*` tag publishes it to GHCR. Build arguments, environment keys, the Nginx
setup and update/rollback steps are in [docs/deployment.md](docs/deployment.md).

## Documentation

| File                                             | Contents                                      |
| ------------------------------------------------ | --------------------------------------------- |
| [docs/SRS.md](docs/SRS.md)                       | Functional and non-functional requirements    |
| [docs/business-rules.md](docs/business-rules.md) | Domain rules, formulas, open questions        |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)     | Application structure and key decisions       |
| [docs/API_SPEC.md](docs/API_SPEC.md)             | How the frontend consumes the API contract    |
| [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md)   | Tokens, typography, motion, layout rules      |
| [docs/SECURITY.md](docs/SECURITY.md)             | Security controls and how to report a problem |
| [docs/deployment.md](docs/deployment.md)         | Docker image, release, environment, Nginx     |
| [docs/PROGRESS.md](docs/PROGRESS.md)             | Build phases and their status                 |
| [docs/ADR/](docs/ADR/)                           | Architecture decision records                 |
| [CONTRIBUTING.md](CONTRIBUTING.md)               | Branches, commits and pull requests           |

## License

Proprietary. See [LICENSE](LICENSE).
