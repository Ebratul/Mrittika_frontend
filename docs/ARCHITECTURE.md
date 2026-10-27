# Architecture

The website and admin UI for mrittikacateringservice.com. The application is scaffolded in Phase 8; until then
this document records the decided structure, and the repository holds tooling, CI and documentation only.
Versions and the reasons for each choice: [ADR 001](ADR/001-stack.md).

## Overview

```
Browser ──► Next.js (App Router, React Server Components)
              ├─ public site  /[locale]/(site)/…   bn (default) and en
              ├─ admin        /[locale]/admin/…    role-aware, signed-in staff
              └─ route handlers for auth cookies (Phase 12)
                     │
                     ▼  typed client generated from the backend's openapi.json (ADR 002)
              Mrittika API  /api/v1/…
```

Server Components fetch catalogue and content on the server with cache tags, so public pages render fast and are
indexable. Client components are used only where there is interaction: cart, pickers, forms, admin tables.

## Planned layout

```
messages/                 bn.json, en.json (identical key sets)
src/
├── app/[locale]/(site)/  home, shop, category, product, dala, program-menu, set-menu, business-card, about,
│                         gallery, reviews, policy, cart, checkout, order, track, account
├── app/[locale]/admin/   dashboard, orders, catalog, menus, bookings, customers, riders, cash-book, accounts,
│                         inventory, purchases, expenses, reports, content, settings, staff, audit
├── components/ui/        primitives restyled to design tokens
├── components/site/      header, footer, product card, dala card, cart drawer, …
├── components/admin/     data table, KPI card, money input, status pill, …
├── lib/api/              generated schema.d.ts and the typed client
├── lib/i18n/             locale config and helpers
├── lib/format/           ৳ currency, Bangla digits, dates (bn-BD / en-GB)
├── stores/               cart and wishlist (persisted on the device)
└── styles/tokens.css     design tokens (docs/DESIGN_SYSTEM.md)
tests/                    unit and component tests
e2e/                      browser tests
```

## Key decisions

| Concern                 | Approach                                                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Routing and language    | next-intl with `/bn` and `/en` prefixes; Bangla is the default; the switcher keeps the path                         |
| Data                    | Server: fetch helpers with revalidation tags. Client: TanStack Query over the generated openapi-fetch client        |
| Forms                   | react-hook-form with Zod schemas; Bangladeshi phone validation shared with checkout and account                     |
| State                   | Zustand for cart and wishlist, persisted locally; server state stays in TanStack Query                              |
| Money                   | Integer paisa in all client arithmetic; the API's recomputed totals are shown as final                              |
| Styling                 | Tailwind CSS v4 driven by CSS variables in `tokens.css`; shadcn/ui primitives copied in and restyled                |
| Motion                  | `motion`, short and purposeful, disabled under `prefers-reduced-motion`                                             |
| Admin tables and charts | TanStack Table (server pagination), Recharts                                                                        |
| Auth (Phase 12)         | Access token in memory, refresh token in an httpOnly cookie handled by route handlers; middleware protects `/admin` |

## Delivery-charge rule in the UI

Checkout shows the subtotal and "ডেলিভারি চার্জ পরে যোগ হবে" and never adds a delivery charge. Order and tracking
pages show "delivery charge pending" until the API reports one. See [business-rules.md](business-rules.md) §2.1.

## Build and deploy

`next build` with `output: standalone` produces a small Node server packaged in a Docker image (Phase 8/15).
Deployment target and environments are described in the SRS (NFR-14).
