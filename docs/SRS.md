# Software requirements specification

Mrittika Catering Service: a bilingual (বাংলা default, English) ordering website and an admin system for
mrittikacateringservice.com, a catering business in Chattogram. The admin side replaces the owner's three Excel
workbooks: Daily Cash Book, Daily Accounts and the Stock sheet.

The same file is kept in both repositories. Domain rules, formulas and worked examples are in
[business-rules.md](business-rules.md); this document says what the system must do and how well. Values the
owner has not decided yet are marked **OPEN** and listed in business-rules.md §5.

Columns: **Phase** is the build phase that delivers the requirement (see [PROGRESS.md](PROGRESS.md)).
**Status** is `done` or `planned`.

## 1. Users and roles

| Actor       | Description                                                                 |
| ----------- | --------------------------------------------------------------------------- |
| Guest       | Browses, orders by phone number without an account, tracks an order         |
| Customer    | Signs in by phone OTP; sees own orders, addresses, wishlist                 |
| SUPER_ADMIN | Owner; everything, including staff and settings                             |
| MANAGER     | Day-to-day operations (scope partly OPEN, see the backend's `docs/rbac.md`) |
| ACCOUNTANT  | Accounts, inventory and reports; reads orders                               |
| KITCHEN     | Today's orders and consumption entry; no catalog edits                      |
| RIDER       | Own assigned deliveries only                                                |

## 2. Functional requirements

### 2.1 Language and content

| ID    | Requirement                                                                                                                                                                                                                   | Phase | Status  |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------- |
| FR-01 | Every page is available in Bangla (`/bn`, default) and English (`/en`); a language switch keeps the current page                                                                                                              | 8     | planned |
| FR-02 | Food and content names are stored as `nameBn` (required) and `nameEn` (optional); English pages fall back to `nameBn`                                                                                                         | 3, 5  | planned |
| FR-03 | Prices show in ৳; Bangla digits are an optional display setting                                                                                                                                                               | 8     | planned |
| FR-04 | Admin manages hero slides, gallery albums, pages (about, policy, terms) in both languages, site settings (phones, WhatsApp, bKash/Nagad numbers, address, map, social links, stats, order lead time) and the business profile | 5, 12 | planned |

### 2.2 Catalogue and menus

| ID    | Requirement                                                                                                                                                                          | Phase    | Status  |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- | ------- |
| FR-10 | Admin-managed categories (chicken, beef, mutton, fish items; rice/biryani/polao; bharta and bhaji; desserts; drinks; dala; program menu; set menu), sortable                         | 3, 5, 12 | planned |
| FR-11 | A dala product has one variant per party size: 2, 3, 4, 6, 8 and 10 persons, each with its own price; real prices are OPEN                                                           | 3, 5     | planned |
| FR-12 | Every dala card and product page has a person-size picker that updates the price and shows an approximate per-person price                                                           | 10       | planned |
| FR-13 | Product listing with category filter, price range, in-stock toggle, sort (default, price up/down, newest, popular), page size 9/12/18/24, grid/list view and filters kept in the URL | 5, 10    | planned |
| FR-14 | Product search over Bangla and English names with suggestions in the header                                                                                                          | 5, 10    | planned |
| FR-15 | Product detail: photos, what a dala contains, quantity, notes, related items                                                                                                         | 5, 10    | planned |
| FR-16 | Program Menu tiers BASIC, STANDARD and PREMIUM with item list, per-head price and minimum guests; estimate = per-head price × guests (tier contents OPEN)                            | 3, 5, 10 | planned |
| FR-17 | Set Menu with a fixed item list and minimum quantity; priced per person or per set (OPEN)                                                                                            | 3, 5, 10 | planned |
| FR-18 | Admin catalogue: create/edit/duplicate products, variants editor, dala components, images, HOT/featured flags, stock status, drag reordering and bulk price updates                  | 5, 12    | planned |

### 2.3 Ordering

| ID    | Requirement                                                                                                                                                                                                                      | Phase     | Status  |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------- |
| FR-20 | Cart drawer and cart page with variant ("৪ জনের"), quantity, notes and subtotal; wishlist kept on the device and synced when signed in                                                                                           | 10, 11    | planned |
| FR-21 | Checkout collects name, Bangladeshi phone (01[3-9]XXXXXXXX), delivery zone, address, preferred date and time (respecting the minimum lead time, OPEN) and payment choice: cash on delivery, or bKash/Nagad with a transaction ID | 6, 11     | planned |
| FR-22 | Checkout never charges delivery. It shows the subtotal and "ডেলিভারি চার্জ পরে যোগ হবে"; the order is created with no delivery charge and status PENDING_CONFIRMATION                                                            | 6, 11     | planned |
| FR-23 | The server recomputes every price; the customer sees and confirms any price that changed before the order is placed                                                                                                              | 6, 11     | planned |
| FR-24 | Orders get sequential numbers `MCS-000001`, `MCS-000002`, …                                                                                                                                                                      | 3, 6      | planned |
| FR-25 | Guest checkout creates or reuses the customer by phone number                                                                                                                                                                    | 4, 6      | planned |
| FR-26 | Order tracking by order number and phone shows the status history, the delivery charge once set, total, paid and due                                                                                                             | 6, 11     | planned |
| FR-27 | Customer account: phone OTP sign-in, order history with reorder, saved addresses, profile                                                                                                                                        | 4, 11     | planned |
| FR-28 | Program Menu booking request (event type, date, guests, venue, phone, notes); flow REQUESTED → QUOTED → CONFIRMED → COMPLETED, or CANCELLED; a confirmed booking with an advance becomes an order                                | 6, 10, 13 | planned |

### 2.4 Order handling (admin)

| ID    | Requirement                                                                                                                                                                                                                                           | Phase | Status  |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ------- |
| FR-30 | Order list by status and as a board, filtered by date, zone, rider, payment status and source (web, phone, WhatsApp, admin); new-order alert                                                                                                          | 6, 13 | planned |
| FR-31 | Admin sets the delivery charge (zone's suggested charge shown as a hint) and discount; this confirms the order and notifies the customer with the final total                                                                                         | 6, 13 | planned |
| FR-32 | Order status follows PENDING_CONFIRMATION → CONFIRMED → PREPARING → OUT_FOR_DELIVERY → DELIVERED, with CANCELLED (reason required) before delivery; CONFIRMED needs a delivery charge, OUT_FOR_DELIVERY needs a rider; other transitions are rejected | 6, 13 | planned |
| FR-33 | Multiple payments per order (cash, bKash, Nagad, bank; advance flag; transaction ID); paid, due = total − payments, and payment status are derived; refunds                                                                                           | 6, 13 | planned |
| FR-34 | Manual entry of phone and WhatsApp orders with a fast keyboard flow (target: under 30 seconds)                                                                                                                                                        | 13    | planned |
| FR-35 | Cash memo and kitchen ticket as PDF with Bangla text                                                                                                                                                                                                  | 6, 13 | planned |
| FR-36 | Riders: assignment, a mobile view of own deliveries, call customer, mark delivered, collect cash (recorded as a payment), payouts                                                                                                                     | 6, 13 | planned |
| FR-37 | Customers: list, profile with order history, lifetime value and due; delivery zones with suggested charges (zone list and charges OPEN)                                                                                                               | 3, 13 | planned |
| FR-38 | Notifications by SMS, WhatsApp link and email, in Bangla and English, when an order is received, its delivery charge is set, it leaves for delivery and it is delivered (SMS provider OPEN)                                                           | 6     | planned |

### 2.5 Accounts, stock and reports (Excel replacement)

| ID    | Requirement                                                                                                                                                                                                                                                                   | Phase     | Status  |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------- |
| FR-40 | Daily Cash Book for any date: one row per delivered order in the owner's column order (rider, status, area, phone, CM no, food details, persons, cash, bKash, bank, Nagad, advance, DC), money out on the right (rider, bazar, creditor, bKash), totals; Excel and PDF export | 7, 14     | planned |
| FR-41 | Daily Accounts per month: sale, persons, purchases per category, expenses per category, net per day, highlighted against a daily target (target OPEN; whether sale includes delivery charges and net includes rider payouts OPEN)                                             | 7, 14     | planned |
| FR-42 | Purchases with supplier, category (grocery, chicken, beef, vuri, kolija, kachchi, leg roast, mutton, fish, shutki, vegetable, egg, doi, dala, packaging), lines, paid and due; supplier payments and a creditor ledger                                                        | 7, 14     | planned |
| FR-43 | Expenses by category; recurring Marketing ৳3,000 and Daily Cost ৳5,050 posted daily, editable or skippable per day                                                                                                                                                            | 7, 14     | planned |
| FR-44 | Inventory items with unit, unit cost and reorder level; movements OPENING, PURCHASE, CONSUMPTION, WASTE, ADJUSTMENT; kitchen consumption entry; low-stock warnings                                                                                                            | 7, 14     | planned |
| FR-45 | Daily Stock Statement: opening, purchase, total, consumption, closing (quantity and value); closing of one day is the next day's opening                                                                                                                                      | 7, 14     | planned |
| FR-46 | Reports: profit and loss by date range, sales by item and category, rider summary, zone report, dashboard KPIs (orders, sales, persons served, average order value, due outstanding, pending delivery charges, low stock)                                                     | 7, 12, 14 | planned |
| FR-47 | Optional import of past Excel workbooks with a dry-run preview and row-level errors (whether needed is OPEN)                                                                                                                                                                  | 7         | planned |

### 2.6 Administration and system

| ID    | Requirement                                                                                                                                                | Phase    | Status  |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------- |
| FR-50 | Staff sign in with email and password; roles SUPER_ADMIN, MANAGER, ACCOUNTANT, KITCHEN, RIDER limit what each can see and change                           | 4, 12    | planned |
| FR-51 | SUPER_ADMIN manages staff accounts: create, reset password, deactivate                                                                                     | 4, 14    | planned |
| FR-52 | Every admin change is recorded in an audit log (who, when, what, before and after), with a viewer                                                          | 4, 14    | planned |
| FR-53 | Reviews: public submission with rating, held for moderation; approved reviews and the average rating are shown                                             | 5, 9, 12 | planned |
| FR-54 | Public pages: home, business card (with vCard and QR code), about (with map), gallery, reviews, policy, terms, contact; floating WhatsApp and call buttons | 9        | planned |
| FR-55 | The API reports its health: database and Redis checks for readiness, a dependency-free liveness check                                                      | 2        | done    |

## 3. Non-functional requirements

| ID     | Requirement                                                                                                                                                                                                                  | Phase    | Status                         |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------ |
| NFR-01 | **Money**: stored as `Decimal(12,2)`; frontend arithmetic in integer paisa; totals always recomputed by the server                                                                                                           | 3, 6, 11 | planned                        |
| NFR-02 | **Performance**: on a mobile 4G profile, LCP < 2.5 s and CLS < 0.1 on home, shop, product and checkout                                                                                                                       | 15       | planned                        |
| NFR-03 | **Accessibility**: WCAG 2.1 AA contrast and keyboard access; Lighthouse accessibility ≥ 95; reduced-motion respected                                                                                                         | 8, 15    | planned                        |
| NFR-04 | **Bangla rendering**: Bangla fonts for screen and PDF, line height 1.7 for Bangla text, conjuncts render correctly in PDFs                                                                                                   | 6, 8     | planned                        |
| NFR-05 | **Responsive**: layouts work from 375 px to 1440 px                                                                                                                                                                          | 8        | planned                        |
| NFR-06 | **Authentication**: staff access tokens live 15 minutes; refresh tokens rotate, are stored hashed and sent as httpOnly, Secure, SameSite=Lax cookies; passwords hashed with argon2; OTPs hashed, valid 5 minutes, 5 attempts | 4        | planned                        |
| NFR-07 | **API protection**: security headers, CORS allowlist, rate limiting (stricter on auth, OTP, checkout and reviews), input validation on every endpoint, uniform error responses without internal details                      | 2, 4     | partly done (Phase 2 baseline) |
| NFR-08 | **Privacy**: tracking requires both order number and phone; secrets, tokens, OTPs and full phone numbers are never logged                                                                                                    | 2, 6     | partly done                    |
| NFR-09 | **Reliability**: health checks for containers and monitoring; nightly off-site database backup with a tested restore                                                                                                         | 2, 15    | partly done                    |
| NFR-10 | **Data**: business records are soft-deleted and carry created/updated timestamps; order lines keep name snapshots                                                                                                            | 3        | planned                        |
| NFR-11 | **API contract**: the backend publishes an OpenAPI document; the frontend generates its types from it; CI fails on a stale contract                                                                                          | 2, 8     | partly done                    |
| NFR-12 | **Quality**: TypeScript strict; backend services ≥ 80% line coverage and at least one end-to-end test per endpoint; critical user flows covered by browser tests; lint, type check, tests and build gate every PR            | 2–15     | partly done                    |
| NFR-13 | **Observability**: structured JSON logs with a request id on every request and error response; error tracking in production                                                                                                  | 2, 15    | partly done                    |
| NFR-14 | **Deployment**: Docker images; Docker Compose on a VPS behind Nginx with Let's Encrypt; staging before production; tagged releases                                                                                           | 2, 15    | partly done                    |
| NFR-15 | **Look and feel**: the brand design system (earthy palette, real food photography, Bangla-first copy) and none of the generic template patterns listed in the frontend's DESIGN_SYSTEM.md                                    | 8–14     | planned                        |
| NFR-16 | **SEO**: per-locale metadata, hreflang alternates, Open Graph images, structured data (catering business, reviews, breadcrumbs), sitemap and robots per locale                                                               | 9, 15    | planned                        |

## 4. Constraints and assumptions

- Two repositories, one for the API and one for the website and admin, linked only by the OpenAPI document
  (ADR 002).
- Delivery area is Chattogram; whether it is the city only is OPEN.
- Online payment starts as manual bKash/Nagad with a transaction ID; a payment gateway is OPEN.
- Real photography, logo and brand assets are needed before the public pages ship (availability OPEN).
