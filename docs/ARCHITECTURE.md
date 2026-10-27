# Architecture

The website and admin UI for mrittikacateringservice.com. The foundation (Phase 8) is in place: routing and
language, design tokens, the site shell, UI primitives and the typed API client; later phases add pages.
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

## Layout

```
messages/                 bn.json, en.json (identical key sets)
src/
├── app/[locale]/         layout (fonts, providers, shell), not-found, error, styleguide (noindex)
├── app/[locale]/(site)/  home, shop, category, product, dala, program-menu, set-menu, business-card, about,
│                         gallery, reviews, policy, cart, checkout, order, track, account (Phases 9–11)
├── app/[locale]/admin/   dashboard, orders, catalog, menus, bookings, customers, riders, cash-book, accounts,
│                         inventory, purchases, expenses, reports, content, settings, staff, audit
├── components/ui/        primitives restyled to design tokens
├── components/site/      header, footer, product card, dala card, cart drawer, …
├── components/admin/     data table, KPI card, money input, status pill, …
├── i18n/                 next-intl routing, request config, navigation, static-locale helper
├── proxy.ts              locale detection and redirects (Next 16's middleware)
├── lib/api/              generated schema.d.ts, server and browser clients, errors, cache tags
├── lib/images/           next/image loader for the self-hosted media variants (ADR 003)
├── lib/format/           ৳ currency, Bangla digits, dates (bn-BD / en-GB)
├── stores/               cart and wishlist (persisted on the device)
└── styles/tokens.css     design tokens (docs/DESIGN_SYSTEM.md)
tests/                    unit and component tests; fixtures and MSW handlers shared with e2e
e2e/                      Playwright + axe; serve.ts builds the app against a mock API (mock-api.ts)
```

## Key decisions

| Concern                 | Approach                                                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Routing and language    | next-intl with `/bn` and `/en` prefixes; Bangla is the default; the switcher keeps the path                         |
| Data                    | Server: fetch helpers with revalidation tags. Client: TanStack Query over the generated openapi-fetch client        |
| Forms                   | react-hook-form with Zod schemas; Bangladeshi phone validation shared with checkout and account                     |
| State                   | Zustand for cart and wishlist, persisted locally; server state stays in TanStack Query                              |
| Money                   | Integer paisa in all client arithmetic; the API's recomputed totals are shown as final                              |
| Styling                 | Tailwind CSS v4 driven by CSS variables in `tokens.css`; shadcn-style primitives on native elements (ADR 001)       |
| Motion                  | `motion`, short and purposeful, disabled under `prefers-reduced-motion`                                             |
| Admin tables and charts | TanStack Table (server pagination), Recharts                                                                        |
| Auth (Phase 12)         | Access token in memory, refresh token in an httpOnly cookie handled by route handlers; middleware protects `/admin` |

## Rendering

Pages under `[locale]` are prerendered for `bn` and `en` and revalidated every 60 s, the same window the API gives
its public responses. Each page calls `staticLocale()` first; next-intl otherwise reads request headers and turns
the page dynamic. A root `loading.tsx` is avoided on purpose: a streamed fallback commits a 200 before a page can
call `notFound()`. The header and footer render without the API (logged), so a deploy never shows a blank page.

## Delivery-charge rule in the UI

Checkout shows the subtotal and "ডেলিভারি চার্জ পরে যোগ হবে" and never adds a delivery charge. Order and tracking
pages show "delivery charge pending" until the API reports one. See [business-rules.md](business-rules.md) §2.1.

## Build and deploy

`next build` with `output: standalone` produces a small Node server, packaged in a Docker image (`Dockerfile`)
that a `v*` tag publishes to GHCR. Image, environment keys, Nginx and rollback: [deployment.md](deployment.md).
