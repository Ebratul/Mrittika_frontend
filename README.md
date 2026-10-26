# Mrittika Catering Service — frontend

Website and admin UI for [mrittikacateringservice.com](https://mrittikacateringservice.com), a bilingual
(বাংলা default, English) catering business in Chattogram. Customers browse dala packages for 2–10 persons,
program and set menus, order without paying delivery up front (admin adds the charge after the order), and
track their order. Staff run orders, bookings, riders, the daily cash book, accounts and stock from the admin.

The API lives in a separate repo, [Mrittika-Backend](https://github.com/muhammadMilon/Mrittika-Backend). Types
are generated from its `docs/api/openapi.json` ([ADR 0002](docs/adr/0002-two-repo-openapi-contract.md)).

## Stack

Next.js App Router, TypeScript strict, Tailwind CSS v4 with design tokens, shadcn/ui restyled, next-intl
(`/bn`, `/en`), TanStack Query with an openapi-fetch client, Vitest and Playwright. Exact versions:
[ADR 0001](docs/adr/0001-stack.md).

## Prerequisites

- Node.js 24 LTS (`nvm use` reads `.nvmrc`)
- pnpm 12 (`packageManager` in package.json; pnpm switches to it automatically)
- Python 3, for the ui-ux-pro-max skill scripts in `.claude/skills/`
- The backend repo checked out next to this one as `../Mrittika_backend`, for `pnpm api:sync` (Phase 8)

## Setup

The application is scaffolded in Phase 8. Until then the repo holds docs, tooling and CI only:

```bash
pnpm install        # also installs the git hooks
pnpm format:check
```

## Documentation

| File                                             | Contents                                                 |
| ------------------------------------------------ | -------------------------------------------------------- |
| [docs/PROJECT_PLAN.md](docs/PROJECT_PLAN.md)     | Full 15-phase plan, the source of truth                  |
| [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md)   | Tokens, typography, motion, the "not AI-looking" rules   |
| [docs/business-rules.md](docs/business-rules.md) | Domain rules, formulas, open questions                   |
| [docs/PROGRESS.md](docs/PROGRESS.md)             | Phase status and where the next session starts           |
| [docs/phases/](docs/phases/)                     | One plan per phase                                       |
| [docs/adr/](docs/adr/)                           | Architecture decisions                                   |
| [CONTRIBUTING.md](CONTRIBUTING.md)               | Branches, commits, PRs, running a phase with Claude Code |

## License

Proprietary. See [LICENSE](LICENSE).
