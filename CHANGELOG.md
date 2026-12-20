# Changelog

All notable changes to this repository are recorded here. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Versions follow [Semantic Versioning](https://semver.org/); v1.0.0 is tagged at the end of Phase 15.

## [Unreleased]

### Added

- Show/hide button on the password fields of the staff sign-in and change-password pages.
- Online bKash payment: choose bKash at checkout and pay on bKash's page, with the result, "pay again" and the amount
  due on the order and tracking pages. The sandbox is labelled as a demo.
- Chat assistant on every public page: answers about the menu, prices, budget and delivery with links to the dishes,
  and an admin page (Settings → Chatbot) for the AI provider, model names, API keys and a connection test.
- Phase 13: admin orders with status tabs and counts, filters (date, area, rider, payment, source, search), a list
  and a kanban board that only allows the moves a role may make, and a new-order alert every 20 seconds with an
  optional beep.
- Phase 13: order detail with customer links, items, totals and due, status timeline and actions, delivery charge
  (with the area's suggestion) and discount, rider assignment, payments with advance, TrxID and refunds, invoice and
  kitchen-ticket PDFs and the audit trail; keyboard-first phone/WhatsApp order entry.
- Phase 13: bookings list and month calendar with quote, confirm with advance, complete and cancel; rider view for
  today's deliveries (call, map, collect cash, delivered); kitchen queue; customers with profile, notes, orders,
  lifetime value, due and block/unblock.
- Phase 11: cart drawer from the header (sizes such as "৪ জনের", quantity, remove, subtotal and the delivery-charge
  note); `/cart` now leads to checkout.
- Phase 11: `/checkout` in four URL-addressable steps (contact, delivery, payment, review): BD phone normalisation,
  delivery areas from the API, date and time slots from the lead time and same-day setting on Dhaka time, cash on
  delivery or bKash/Nagad with the merchant numbers from site settings (off while not set) and a TrxID, a server
  quote before ordering with a changed-price diff the customer accepts, and an Idempotency-Key per attempt.
- Phase 11: `/order/[orderNo]` after checkout (status timeline, lines, delivery charge pending, WhatsApp and
  tracking links) and `/track` by order number and phone with delivery charge, discount, total, paid and due.
- Phase 11: `/account` after OTP sign-in with orders and reorder, `/account/orders/[orderNo]`, saved addresses,
  the account wishlist (the device list is merged on sign-in and mirrored while signed in) and the profile.
- Phase 11: analytics hooks (view_item, add_to_cart, begin_checkout, purchase) behind a no-op adapter.

- Phase 14: daily cash book in the owner's column order with the money-out block, sticky totals, day tabs and
  Excel/PDF downloads; daily accounts month grid with red/green days, a sale and net chart and Excel/PDF export.
- Phase 14: purchases quick entry (lines, total and due as you type) and list; suppliers with payments and the
  creditor ledger with a running balance; expenses, recurring expenses (post for a day, skip) and rider payouts.
- Phase 14: stock items, the daily stock statement (opening, purchase, total, consumption, closing in quantity and
  value) with low-stock alerts and adjustments, and today's kitchen consumption and waste entry.
- Phase 14: profit and loss, sales, rider and zone reports with CSV export; staff and roles; audit log with filters.
- Phase 15: production Docker image (standalone server, non-root, healthcheck) and a release workflow that pushes
  it to GHCR on `v*` tags.
- Phase 15: web app manifest and app icons drawn from the clay-pot mark; bilingual root error boundary.
- Phase 15: `docs/deployment.md` for the frontend image, environment keys, Nginx and cookie domain, updates and
  rollback.
- Shop listings: a compact four-across grid beside the grid and list views, an inline "দেখান: ৯ / ১২ / ১৮ / ২৪"
  page-size picker, and a quick view that opens a dish with its sizes, price and buttons without leaving the list.
- Product cards: stock status in words and an icon on every card, wishlist and quick view in the photo corner.
- Dala cards: tapping the chosen size again, or "বাদ দিন", clears it; the card then shows the "from" price and
  waits for a size before adding to the cart.
- Phase 10: `/shop`, `/category/[slug]` and `/search` with a category strip, filters (party size, in stock, popular,
  price), sort, page size, grid/list view, all kept in the URL; skeletons, empty state and pagination.
- Phase 10: product cards and `/product/[slug]` with the dala size picker (২–১০ জনের, approximate per-person price),
  quantity, kitchen note, sticky mobile bar, related items and Product JSON-LD with one offer per size.
- Phase 10: `/program-menu` with tiers as printed menus, a live estimate and the booking request form (BD phone
  normalisation, lead time from site settings, reference and WhatsApp follow-up); `/set-menu` and `/set-menu/[slug]`.
- Phase 10: persisted, versioned cart store in integer paisa and a local wishlist, with header badges, the cart total
  and an add-to-cart toast; `/dala` and the menu categories redirect to their own pages.
- Phase 9: public pages from the API with cache tags: home (hero from slides, dala head-count chips, category
  carousel, featured and HOT dishes, program menu as a printed menu card, set menus, why us, stats, reviews,
  delivery-charge note, call to action), business card (server-drawn QR code, vCard built in the browser), about,
  gallery and albums (masonry, keyboard lightbox), reviews (rating summary, pages, moderated submit form with a
  honeypot), policy, terms and contact.
- Phase 9: per-page metadata with canonical and hreflang pointing at the page itself, Open Graph image,
  FoodEstablishment, AggregateRating and BreadcrumbList structured data, sitemap and robots for both languages.
- Phase 9: `uqr` for the QR code (ADR 001); content handlers for the fixture API.
- Phase 8: Next.js 16 App Router with next-intl (`/bn` default, `/en`), locale-aware fonts (Fraunces, Manrope,
  Tiro Bangla, Anek Bangla) and design tokens with full colour ramps and contrast tests.
- Phase 8: typed API layer from the backend's OpenAPI document (`pnpm api:sync`, checked in CI), server client with
  cache tags, browser client with in-memory token and single-flight refresh, typed `ApiError`.
- Phase 8: site shell (top bar, sticky header, search with suggestions, category drawer, navigation, footer,
  floating call and WhatsApp, skip link, not-found and error pages) and UI primitives, shown on `/styleguide`.
- Phase 8: ৳ and Bangla-digit formatting in paisa, Asia/Dhaka dates, image loader for self-hosted media (ADR 003).
- Phase 8: Vitest with Testing Library and MSW, Playwright with axe against a fixture API; security headers.
- Phase 1: business rules, ADRs 001–002 and the progress tracker in `docs/`.
- Phase 1: Prettier, Husky, lint-staged and commitlint; CI, CodeQL and Dependabot workflows; PR and issue templates.
- Phase 1: pnpm 12.15.0 with exact version pinning, Node 24.22.1 LTS.

### Fixed

- Phase 9: every page announced the home page as its language alternate.

### Changed

- Documentation restructured: requirements in `docs/SRS.md`, plus `ARCHITECTURE.md`, `API_SPEC.md` and
  `SECURITY.md`; decision records moved to `docs/ADR/` and renumbered 001, 002.
