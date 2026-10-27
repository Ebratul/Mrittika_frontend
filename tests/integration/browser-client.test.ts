import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';

import { browserApi } from '@/lib/api/browser';
import { getAccessToken, setAccessToken } from '@/lib/api/session';

import { API_ORIGIN, server } from '../msw/server';

const me = { id: 'c1', name: 'Test customer', phone: '01700000000', email: null, addresses: [] };
const tokenInvalid = {
  statusCode: 401,
  code: 'TOKEN_INVALID',
  message: 'Token expired',
  details: null,
};

/** /customers/me accepts only `fresh-token`; /auth/refresh hands it out, counting the calls. */
function useSessionApi({ refreshOk = true } = {}) {
  const calls = { refresh: 0, me: [] as { auth: string | null; csrf: string | null }[] };
  server.use(
    http.post(`${API_ORIGIN}/api/v1/auth/refresh`, async ({ request }) => {
      calls.refresh += 1;
      expect(request.headers.get('X-Requested-With')).toBe('mcs');
      expect(await request.json()).toEqual({ subject: 'customer' });
      return refreshOk
        ? HttpResponse.json({ accessToken: 'fresh-token', expiresIn: 900 })
        : HttpResponse.json({ ...tokenInvalid, message: 'Refresh token invalid' }, { status: 401 });
    }),
    http.get(`${API_ORIGIN}/api/v1/customers/me`, ({ request }) => {
      const auth = request.headers.get('Authorization');
      calls.me.push({ auth, csrf: request.headers.get('X-Requested-With') });
      return auth === 'Bearer fresh-token'
        ? HttpResponse.json(me)
        : HttpResponse.json(tokenInvalid, { status: 401 });
    }),
  );
  return calls;
}

beforeEach(() => {
  setAccessToken('stale-token');
});

describe('browser API client', () => {
  it('refreshes an expired token once and repeats the request with the new one', async () => {
    const calls = useSessionApi();
    const result = await browserApi.GET('/api/v1/customers/me');
    expect(result.response.status).toBe(200);
    expect(result.data).toEqual(me);
    expect(calls.refresh).toBe(1);
    expect(calls.me).toEqual([
      { auth: 'Bearer stale-token', csrf: 'mcs' },
      { auth: 'Bearer fresh-token', csrf: 'mcs' },
    ]);
    expect(getAccessToken()).toBe('fresh-token');
  });

  it('shares one refresh between requests that expire together', async () => {
    const calls = useSessionApi();
    const results = await Promise.all([
      browserApi.GET('/api/v1/customers/me'),
      browserApi.GET('/api/v1/customers/me'),
      browserApi.GET('/api/v1/customers/me'),
    ]);
    expect(results.map((result) => result.response.status)).toEqual([200, 200, 200]);
    expect(calls.refresh).toBe(1);
  });

  it('gives up after a failed refresh and forgets the token', async () => {
    const calls = useSessionApi({ refreshOk: false });
    const result = await browserApi.GET('/api/v1/customers/me');
    expect(result.response.status).toBe(401);
    expect(result.error).toMatchObject({ code: 'TOKEN_INVALID' });
    expect(calls.refresh).toBe(1);
    expect(calls.me).toHaveLength(1);
    expect(getAccessToken()).toBeNull();
  });

  it('refreshes once after a reload, when the first call goes out without a token', async () => {
    setAccessToken(null);
    const calls = useSessionApi();
    server.use(
      http.get(`${API_ORIGIN}/api/v1/customers/me`, ({ request }) =>
        request.headers.get('Authorization') === 'Bearer fresh-token'
          ? HttpResponse.json(me)
          : HttpResponse.json({ ...tokenInvalid, code: 'UNAUTHORIZED' }, { status: 401 }),
      ),
    );
    const result = await browserApi.GET('/api/v1/customers/me');
    expect(result.data).toEqual(me);
    expect(calls.refresh).toBe(1);
  });

  it('does not refresh for other 401s', async () => {
    let refreshed = false;
    server.use(
      http.post(`${API_ORIGIN}/api/v1/auth/refresh`, () => {
        refreshed = true;
        return HttpResponse.json({ accessToken: 'x', expiresIn: 900 });
      }),
      http.get(`${API_ORIGIN}/api/v1/customers/me`, () =>
        HttpResponse.json({ ...tokenInvalid, code: 'UNAUTHORIZED' }, { status: 401 }),
      ),
    );
    const result = await browserApi.GET('/api/v1/customers/me');
    expect(result.response.status).toBe(401);
    expect(refreshed).toBe(false);
  });
});
