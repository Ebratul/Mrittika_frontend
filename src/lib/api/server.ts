import 'server-only';

import createClient from 'openapi-fetch';

import type { CacheTag } from './cache-tags';
import type { paths } from './schema';

// Public routes are cached for a minute at the edge (s-maxage=60 on the API); the server cache matches it.
const DEFAULT_REVALIDATE_SECONDS = 60;

// The schema's paths already start with /api/v1, so the client needs only the origin.
function apiOrigin(): string {
  return new URL(
    process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1',
  ).origin;
}

/**
 * Typed client for Server Components. Each call is cached under the backend's tags, so revalidating a tag
 * (after GET /cache/versions reports a new version) refreshes exactly the pages that used it.
 */
export function serverApi(tags: readonly CacheTag[], revalidate = DEFAULT_REVALIDATE_SECONDS) {
  return createClient<paths>({
    baseUrl: apiOrigin(),
    fetch: (request: Request) => fetch(request, { next: { tags: [...tags], revalidate } }),
  });
}
