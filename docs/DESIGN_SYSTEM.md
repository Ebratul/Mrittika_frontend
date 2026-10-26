# Design system — মৃত্তিকা

মৃত্তিকা means soil. The brand draws on clay pots, banana leaves and the warmth of turmeric and spice: a warm,
photography-led, editorial catering brand. It is not the red-and-green WooCommerce look of the demo site.

Tokens live in `src/styles/tokens.css` (Phase 8) and are the only source of colour, type and spacing. A
hard-coded hex value or font name in a component is a review finding.

## Colour

Starting values from PROJECT_PLAN.md §6.1. Phase 8 builds the full 50–950 ramps around them with the
ui-ux-pro-max skill and re-checks contrast.

| Token                  | Hex       | Use                                      |
| ---------------------- | --------- | ---------------------------------------- |
| `--clay-600` (primary) | `#A9502A` | Primary button, active nav, price        |
| `--clay-50`            | `#FBF1EA` | Section tint                             |
| `--earth-900`          | `#2E211A` | Heading text, footer background          |
| `--turmeric-500`       | `#D99A2B` | Accent, HOT badge, rating stars          |
| `--leaf-700`           | `#355E34` | Success, in stock, WhatsApp-adjacent CTA |
| `--rice-50`            | `#FBF7F0` | Page background (never pure white)       |
| `--stone-500`          | `#8A7F76` | Muted text, borders                      |

Measured WCAG contrast (AA: 4.5:1 for body text, 3:1 for large text and UI parts):

| Pair                                    |       Ratio | Verdict                                                                    |
| --------------------------------------- | ----------: | -------------------------------------------------------------------------- |
| earth-900 on rice-50                    |       14.58 | body text                                                                  |
| clay-600 on rice-50                     |        5.08 | body text, prices, links                                                   |
| white on clay-600                       |        5.43 | primary button label                                                       |
| clay-600 on clay-50                     |        4.88 | text inside tinted sections                                                |
| leaf-700 on rice-50 / white on leaf-700 | 7.02 / 7.49 | status text, success button                                                |
| earth-900 on turmeric-500               |        6.38 | HOT badge label                                                            |
| stone-500 on rice-50                    |        3.66 | **large text and borders only**; muted body text needs a darker stone step |
| turmeric-500 on rice-50                 |        2.28 | **never text**; decoration and star fills only                             |

Admin uses the same tokens with more neutral surface (rice, stone). Clay appears only on the primary action
of a screen so tables and figures stay easy on the eyes.

## Typography

All Google Fonts, self-hosted through `next/font/google`. The font stack switches with the locale.

| Role                          | English (`en`)                                | বাংলা (`bn`)                               |
| ----------------------------- | --------------------------------------------- | ------------------------------------------ |
| Display: hero, section titles | Fraunces (soft serif, optical size axis)      | Tiro Bangla                                |
| UI and body                   | Manrope                                       | Anek Bangla (variable)                     |
| Numbers in admin              | Manrope, `font-variant-numeric: tabular-nums` | same; Bangla digits are an optional toggle |

- Line height: 1.7 for Bangla text, 1.55 for English. Bangla conjuncts (যুক্তাক্ষর) clip at tighter values.
- A Bangla headline is not the English one with a different font. Copy is written per locale.
- Phase 8 verifies pairing and contrast with the ui-ux-pro-max skill.

## Spacing, radius, elevation

Proposed for Phase 8 and finalised there:

- Spacing on a 4 px base: 4, 8, 12, 16, 24, 32, 48, 64, 96. Section padding is 64–96 px on desktop and
  40–48 px on mobile.
- Radius: small (6 px) for inputs and chips, medium (12 px) for cards and photos. No pill-shaped cards.
- Elevation: borders and tone shifts first; one soft shadow level for drawers and dialogs.
- Layout checked at 375, 768, 1024 and 1440 px.

## Motion

Library: `motion` (`motion/react`).

- Little motion, and only where it means something: section reveal 200–300 ms, the cart fly-in when an item is
  added, a slight photo zoom on hover, an animated price when the dala size changes.
- No bouncy springs, infinite floating blobs or parallax decoration.
- `prefers-reduced-motion: reduce` turns reveals and zooms off; state changes still happen instantly.

## Key components

Site: Header (search, phone, delivery area, language switch, sticky compact on scroll), CategoryDrawer,
HeroSlider, DalaSizePicker (segmented ২·৩·৪·৬·৮·১০, animated price), ProductCard (grid and list), MenuSheet
(program and set menus laid out like a printed menu), CartDrawer, CheckoutStepper, OrderTimeline, ReviewCard,
BusinessCard, FloatingContact (WhatsApp, Call).

Admin: DataTable, KPI card, ChartCard, StatusPill, MoneyInput (৳), DateRangePicker, ExportButton.

Primitives (`components/ui`): button, input, select, segmented control, drawer, dialog, toast, badge, skeleton,
tabs, carousel. They start from shadcn/ui and are restyled to these tokens.

## Rules against the "AI-generated" look

These come from PROJECT_PLAN.md §6.3 and are enforced in review by `ui-designer` and `code-reviewer`.

1. No purple or blue gradients, no glassmorphism cards, no centred-everything hero, no emoji used as icons.
   Icons are Phosphor (duotone).
2. No repeated 3-column feature-card grid. Each section gets a layout that fits its content: an asymmetric
   hero, menus as a printed-menu list, dala as a tray illustration.
3. Real food photography first, no stock illustration. A subtle paper-grain texture and hand-drawn
   alpana-style dividers (custom SVG).
4. Copy reads like a person wrote it: "আজকের ডালা", "৪ জনের জন্য যথেষ্ট". Never "Elevate your dining
   experience".
5. Motion stays small and meaningful (see Motion above).
6. In code, comments explain why, never what. No boilerplate comments, no leftover TODOs, meaningful names,
   small focused components.
7. Components taken from 21st.dev or kokonutui are always restyled to these tokens; their demo copy and colours
   are removed before merge.

## Tooling

- `ui-ux-pro-max` skill at `.claude/skills/ui-ux-pro-max/`: the `ui-designer` agent runs it before every new
  screen for palette, typography and UX checks, for example
  `python3 .claude/skills/ui-ux-pro-max/scripts/search.py "catering menu" --domain ux`.
- 21st.dev and kokonutui components arrive through `npx shadcn add <url>`.
- Playwright MCP screenshots at 375 px and 1440 px are reviewed for every UI phase (MCP server added in Phase 8).
