# Progress

Both repos keep this table in step. Phases 1 and 15 touch both repos; 2–7 are backend, 8–14 frontend.
Requirements per phase are in [SRS.md](SRS.md).

| Phase                                                 | Status      | Branch/PR                                                                                                                                        | Date       | Notes                                                                                                       |
| ----------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ---------- | ----------------------------------------------------------------------------------------------------------- |
| 1 Bootstrap, docs and tooling                         | done        | [Backend #1](https://github.com/muhammadMilon/Mrittika-Backend/pull/1), [Frontend #1](https://github.com/muhammadMilon/Mrittika-Frontend/pull/1) | 2026-10-27 | CI green; CodeQL skipped while the repos are private                                                        |
| 2 Backend foundation                                  | done        | [Backend #2](https://github.com/muhammadMilon/Mrittika-Backend/pull/2)                                                                           | 2026-10-27 | CI green (quality, unit and e2e tests, build, contract). Vitest and native Zod validation (backend ADR 001) |
| 3 Database schema & seed                              | not started |                                                                                                                                                  |            | Needs the schema-related answers in business-rules.md §5                                                    |
| 4 Auth, RBAC, users, customers                        | not started |                                                                                                                                                  |            |                                                                                                             |
| 5 Catalog, menus, content, media API                  | not started |                                                                                                                                                  |            |                                                                                                             |
| 6 Orders, payments, delivery, bookings API            | not started |                                                                                                                                                  |            |                                                                                                             |
| 7 Inventory, purchases, expenses, reports API         | not started |                                                                                                                                                  |            |                                                                                                             |
| 8 Frontend foundation & design system                 | not started |                                                                                                                                                  |            |                                                                                                             |
| 9 Public pages                                        | not started |                                                                                                                                                  |            |                                                                                                             |
| 10 Shop, dala, program & set menu                     | not started |                                                                                                                                                  |            |                                                                                                             |
| 11 Cart, checkout, tracking, account                  | not started |                                                                                                                                                  |            |                                                                                                             |
| 12 Admin I: shell, dashboard, catalog, content        | not started |                                                                                                                                                  |            |                                                                                                             |
| 13 Admin II: orders, bookings, riders, customers      | not started |                                                                                                                                                  |            |                                                                                                             |
| 14 Admin III: cash book, accounts, inventory, reports | not started |                                                                                                                                                  |            |                                                                                                             |
| 15 Hardening, SEO, docs, deploy                       | not started |                                                                                                                                                  |            |                                                                                                             |

## Next

Phase 3 — Database schema & seed, in the backend repo, on a `feat/phase-03-...` branch from an up-to-date
`main`. Before seeding, settle the open questions in [business-rules.md](business-rules.md) §5 that shape the
schema:

- Set Menu priced per person or per set
- whether OUT_FOR_DELIVERY can be cancelled, and whether a seventh order state exists
- whether a day's Sale includes delivery charges and Net subtracts rider payouts
- delivery zones with suggested charges

Real dala prices can stay flagged placeholders until the owner provides them.
