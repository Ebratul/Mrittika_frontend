# Security

Controls for the website and admin UI. Server-side controls are documented in the backend repository's
`docs/SECURITY.md`. Most items here arrive with the Next.js application (Phase 8 onward); the status column says
which.

| Area          | Control                                                                                                                                                 | Status     |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| Secrets       | Only `NEXT_PUBLIC_*` values reach the browser bundle, and none of them are secrets. Real `.env*` files are git-ignored; `.env.example` holds names only | in place   |
| Dependencies  | Exact versions; Dependabot opens weekly update PRs; CI installs from the lockfile                                                                       | in place   |
| CI            | Workflows run with read-only repository permissions; no secrets are exposed to pull requests                                                            | in place   |
| Headers       | Content-Security-Policy, HSTS, `X-Content-Type-Options`, `Referrer-Policy` and frame protection from `next.config`                                      | Phase 8    |
| Auth tokens   | Refresh token in an httpOnly, Secure, SameSite=Lax cookie set by route handlers; access token kept in memory, never in localStorage                     | Phase 12   |
| CSRF          | SameSite=Lax cookies plus same-origin route handlers for token refresh                                                                                  | Phase 12   |
| XSS           | React escaping by default; admin rich text (about, policy, terms) is sanitised before rendering; no other raw HTML                                      | Phase 9/12 |
| Admin access  | Middleware blocks `/admin` without a session; the sidebar and actions follow the user's role, and the API enforces the same roles                       | Phase 12   |
| Customer data | Order tracking requires both order number and phone (SRS NFR-08)                                                                                        | Phase 11   |
| Payments      | No card data is handled; bKash/Nagad transaction IDs are recorded for manual verification                                                               | Phase 11   |

## Reporting a problem

The repository is private. Report suspected vulnerabilities to the repository owner directly, not in an issue
or pull request.
