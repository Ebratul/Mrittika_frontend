# Mrittika Catering Service — frontend

## Product

Bilingual (bn default, en) catering ordering site and admin ERP for mrittikacateringservice.com, Chattogram.
This repo is the website and admin UI. The API is the sibling repo `../Mrittika_backend` (GitHub:
Mrittika-Backend).

- Dala packages: one product, variants for 2/3/4/6/8/10 persons, each with its own price; every dala card has a
  person-size picker.
- Program Menu: tiers BASIC/STANDARD/PREMIUM, per-head price × guests, minGuests; a booking request, not a
  purchase.
- Set Menu: fixed items, per-person price, minimum quantity.
- Delivery charge is NOT charged at checkout. Checkout shows the subtotal and "ডেলিভারি চার্জ পরে যোগ হবে";
  admin sets the charge later and tracking shows the final total.
- Admin replaces the owner's Excel: Daily Cash Book, Daily Accounts, Stock statement.

Rules, formulas and open questions: `docs/business-rules.md`. Never invent a price, menu item or provider.

## Stack

Next.js App Router (RSC, TypeScript strict), Tailwind CSS v4 + CSS-variable tokens, shadcn/ui restyled,
`motion`, Phosphor Icons, next-intl, TanStack Query + openapi-typescript/openapi-fetch, react-hook-form + zod,
Zustand, TanStack Table, Recharts, Vitest + Testing Library, Playwright + axe. pnpm, Node 24 LTS.
Versions are pinned in `docs/adr/0001-stack.md`. Never add a dependency without recording it in `docs/adr/`.

## Layout

```
Mrittika_frontend/
├── CLAUDE.md, .claude/{agents,commands,skills/ui-ux-pro-max,settings.json}
├── docs/        PROJECT_PLAN.md, DESIGN_SYSTEM.md, PROGRESS.md, business-rules.md, phases/, adr/
├── messages/    bn.json, en.json                                           (Phase 8)
├── src/
│   ├── app/[locale]/(site)/   home, shop, menu, dala, program-menu, set-menu, business-card, about, gallery,
│   │                          reviews, policy, cart, checkout, track, account
│   ├── app/[locale]/admin/    dashboard, orders, catalog, menus, bookings, customers, riders, cash-book,
│   │                          accounts, inventory, purchases, expenses, reports, content, settings, staff, audit
│   ├── components/{ui,site,admin}/
│   ├── stores/    Zustand stores (cart, wishlist)
│   ├── lib/api/   generated schema.d.ts + client;   lib/i18n/, lib/format/ (৳, Bangla digits, dates)
│   └── styles/tokens.css
├── tests/ (unit), e2e/ (Playwright)
└── Dockerfile
```

## Coding rules

- TypeScript strict. No `any`, no unused exports. Server Components by default; `"use client"` only where
  state or browser APIs are needed.
- Money in UI math is integer paisa; format with `lib/format` only. The server's totals are authoritative.
- API calls go through the generated client. Never hand-write a response type that `schema.d.ts` provides.
- Comments explain why, never what. No boilerplate comments, no leftover TODOs. Small, named components.

## i18n rules

- Every user-facing string comes from `messages/bn.json` and `messages/en.json`; the key sets are identical.
- Food names come from the DB: `nameBn` always, `nameEn` on `/en` when present, otherwise `nameBn`.
- Bangla copy is written for Bangla readers, not translated word by word. Dates bn-BD / en-GB; ৳ currency;
  Bangla digits are a display option.

## Design rules

Follow `docs/DESIGN_SYSTEM.md`. Before any new screen, the `ui-designer` agent consults the ui-ux-pro-max skill
(`.claude/skills/ui-ux-pro-max/`) and the design system.

- Colours, fonts and spacing only from `styles/tokens.css`. No hard-coded hex values.
- No purple/blue gradients, no glassmorphism, no centred-everything hero, no emoji icons, no repeated
  3-column card grids, no generic marketing copy ("Elevate your dining experience").
- Real food photography first. Motion small and meaningful (200–300 ms), `prefers-reduced-motion` respected.
- Any 21st.dev or kokonutui component is restyled to tokens; demo copy and colours never ship.
- Contrast WCAG AA; `stone-500` and `turmeric-500` are not body-text colours (see the contrast table).
- Check every UI change with Playwright MCP screenshots at 375 px and 1440 px (Playwright MCP is added in Phase 8).

## Testing rules

- Every feature ships with tests: Vitest for logic and components (cart math in paisa, formatters, pickers),
  Playwright for flows (browse → dala 6 জন → checkout → track; admin order → delivery charge → payment).
- i18n key parity test and axe checks run in CI.

## Workflow

- Each phase: `/phase NN` → approve `docs/phases/phase-NN.md` → implement → `/review` → `/ship`.
- Cross-repo phases (11, 13, 14): `claude --add-dir ../Mrittika_backend`; contract fixes ship as a backend PR
  first, then `pnpm api:sync` here.
- Subagents: `ui-designer`, `nextjs-builder`, `i18n-checker`, `a11y-perf-auditor`, `e2e-tester`, `docs-writer`,
  `code-reviewer` (read-only diff review, must not have written the code).

## Definition of done

1. The phase's "Done when" list is fully checked.
2. `pnpm lint && pnpm typecheck && pnpm test && pnpm build` pass; `pnpm e2e` passes for flow changes.
3. bn and en both render; i18n-checker clean; screenshots reviewed at 375 and 1440 px.
4. code-reviewer has no open blocker or major findings.
5. `docs/PROGRESS.md` and `CHANGELOG.md` are updated; the PR is green.

## Commands

Available now:

```
pnpm install        install deps and git hooks
pnpm format         prettier --write .
pnpm format:check   prettier --check .
pnpm lint           placeholder until Phase 8
python3 .claude/skills/ui-ux-pro-max/scripts/search.py "<query>" --domain <style|color|typography|ux|chart>
```

From Phase 8 (do not assume they exist before then; check package.json):

```
pnpm dev | build | lint | typecheck | test | e2e
pnpm api:sync       regenerate src/lib/api/schema.d.ts from OPENAPI_SCHEMA_PATH
```
