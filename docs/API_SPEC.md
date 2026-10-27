# API usage

The API contract is owned by the backend repository: `docs/api/openapi.json` there, also served as Swagger UI at
`/api/docs` in development. This document describes how the frontend consumes it. Why the repositories are
linked this way: [ADR 002](ADR/002-two-repo-openapi-contract.md).

## Generating the client (Phase 8)

```bash
pnpm api:sync   # reads OPENAPI_SCHEMA_PATH (default ../Mrittika_backend/docs/api/openapi.json)
```

- openapi-typescript writes `src/lib/api/schema.d.ts`; the file is committed.
- openapi-fetch builds a typed client from it; requests and responses are checked at compile time.
- CI regenerates the file from the committed schema and fails if it differs, so stale types cannot merge.
- Never hand-write a type the schema already describes. If the contract is wrong, fix it in the backend first.

## Base URLs

| Variable              | Used by                                                           |
| --------------------- | ----------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL` | Browser requests                                                  |
| `API_URL`             | Server Components and route handlers (may be an internal address) |

## Conventions from the API

| Topic             | Convention                                                                                              |
| ----------------- | ------------------------------------------------------------------------------------------------------- |
| Paths             | `/api/v1/...`                                                                                           |
| Lists             | `{ data: [...], meta: { page, pageSize, total, totalPages } }`; `pageSize` is one of 9, 12, 18, 24, 50  |
| Errors            | `{ statusCode, code, message, details?, requestId, timestamp }`                                         |
| Validation errors | `code: VALIDATION_FAILED`, `details: [{ path, message }]`; map `path` to the form field                 |
| Request id        | Every response has an `x-request-id` header; show it with unexpected errors so support can find the log |
| Language          | Public endpoints take `?locale=bn                                                                       | en` and return names with the Bangla fallback already applied (Phase 5) |
| Auth (Phase 4)    | Staff: `Authorization: Bearer <access token>`; the refresh token travels only as an httpOnly cookie     |

## Error handling in the UI

| `code`                                                     | UI behaviour                                                                               |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `VALIDATION_FAILED`                                        | Show messages next to the fields named in `details`                                        |
| `UNAUTHORIZED`                                             | Try one refresh, then send the user to sign-in                                             |
| `FORBIDDEN`                                                | Show "not allowed" without retrying                                                        |
| `NOT_FOUND`                                                | Render the 404 page for page loads; an inline message for actions                          |
| `CONFLICT`                                                 | Show the server message (for example an illegal order status change) and reload the record |
| `TOO_MANY_REQUESTS`                                        | Ask the user to wait before retrying                                                       |
| `SERVICE_UNAVAILABLE`, `INTERNAL_ERROR`, `REQUEST_TIMEOUT` | Generic error with the request id and a retry action                                       |

## Caching

Public catalogue and content requests carry revalidation tags (Phase 9). Admin mutations revalidate the tags they
affect, so the public site reflects changes without a redeploy.
