'use client';

import createClient, { type Middleware } from 'openapi-fetch';

import type { paths } from './schema';
import { getAccessToken, setAccessToken } from './session';

// The schema's paths already start with /api/v1, so the client needs only the origin.
const API_ORIGIN = new URL(process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1')
  .origin;
const REFRESH_PATH = '/api/v1/auth/refresh';

let refreshing: Promise<boolean> | null = null;

/**
 * One refresh for any number of requests that hit an expired token at once (single flight). The cookie route
 * needs the CSRF header; the API answers with a new access token and rotates the cookie.
 */
function refreshSession(): Promise<boolean> {
  refreshing ??= fetch(`${API_ORIGIN}${REFRESH_PATH}`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'mcs' },
    body: JSON.stringify({ subject: 'customer' }),
  })
    .then(async (response) => {
      if (!response.ok) {
        setAccessToken(null);
        return false;
      }
      const body = (await response.json()) as { accessToken: string };
      setAccessToken(body.accessToken);
      return true;
    })
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

const retryable = new WeakMap<Request, Request>();

const auth: Middleware = {
  onRequest({ request }) {
    request.headers.set('X-Requested-With', 'mcs');
    const token = getAccessToken();
    if (token) request.headers.set('Authorization', `Bearer ${token}`);
    // Kept before the body is read, in case the request has to be sent again after a refresh.
    retryable.set(request, request.clone());
    return request;
  },
  async onResponse({ request, response }) {
    if (response.status !== 401 || new URL(request.url).pathname === REFRESH_PATH) return response;
    const body = (await response
      .clone()
      .json()
      .catch(() => null)) as { code?: string } | null;
    const sentWith = request.headers.get('Authorization');
    // After a reload the token is gone from memory, so the first call goes out without one; the cookie may still
    // hold a session. A request that did carry a token is refreshed only when the API says it expired.
    const expired =
      body?.code === 'TOKEN_INVALID' || (sentWith === null && body?.code === 'UNAUTHORIZED');
    if (!expired) return response;
    const copy = retryable.get(request);
    if (!copy) return response;
    // Another request already refreshed while this one was in flight: retry with the new token, do not rotate again.
    const current = getAccessToken();
    const alreadyRefreshed = current !== null && sentWith !== `Bearer ${current}`;
    if (!alreadyRefreshed && !(await refreshSession())) return response;
    copy.headers.set('Authorization', `Bearer ${getAccessToken() ?? ''}`);
    return fetch(copy, { credentials: 'include' });
  },
};

/** Typed client for Client Components: cookies included, the CSRF header set, expired tokens refreshed once. */
export const browserApi = createClient<paths>({ baseUrl: API_ORIGIN, credentials: 'include' });
browserApi.use(auth);
