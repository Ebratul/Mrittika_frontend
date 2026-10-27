# Security

Controls for the website and admin UI. Server-side controls are documented in the backend repository's
`docs/SECURITY.md`. The status column says which controls are in place and which arrive with a later phase.

| Area           | Control                                                                                                                                                                                      | Status     |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| Secrets        | Only `NEXT_PUBLIC_*` values reach the browser bundle, and none of them are secrets. Real `.env*` files are git-ignored; `.env.example` holds names only                                      | in place   |
| Dependencies   | Exact versions; Dependabot opens weekly update PRs; CI installs from the lockfile                                                                                                            | in place   |
| CI             | Workflows run with read-only repository permissions; no secrets are exposed to pull requests                                                                                                 | in place   |
| Headers        | CSP (self, the API origin for `connect-src`, the media origin for `img-src`), HSTS, nosniff, Referrer-Policy, `X-Frame-Options: DENY`, Permissions-Policy, no `X-Powered-By`; checked by e2e | in place   |
| Customer token | Access token only in memory (`lib/api/session.ts`); refresh via the API's httpOnly `mcs_crt` cookie with the `X-Requested-With: mcs` header                                                  | in place   |
| Auth tokens    | Refresh token in an httpOnly, Secure, SameSite=Lax cookie set by route handlers; access token kept in memory, never in localStorage                                                          | Phase 12   |
| CSRF           | SameSite=Lax cookies plus same-origin route handlers for token refresh                                                                                                                       | Phase 12   |
| XSS            | React escaping by default; admin rich text (about, policy, terms) is sanitised before rendering; JSON-LD scripts are `JSON.stringify` output with `<` escaped; no other raw HTML             | Phase 9/12 |
| Admin access   | Middleware blocks `/admin` without a session; the sidebar and actions follow the user's role, and the API enforces the same roles                                                            | Phase 12   |
| Customer data  | Order tracking requires both order number and phone (SRS NFR-08)                                                                                                                             | Phase 11   |
| Payments       | No card data is handled; bKash/Nagad transaction IDs are recorded for manual verification                                                                                                    | Phase 11   |

## Reporting a problem

The repository is private. Report suspected vulnerabilities to the repository owner directly, not in an issue
or pull request.
