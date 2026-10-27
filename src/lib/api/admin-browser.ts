'use client';

import createClient, { type Middleware } from 'openapi-fetch';

import { getStaffToken, notifyStaffSessionExpired, setStaffToken } from './admin-session';
import { ApiError, isApiErrorBody } from './errors';
import type { paths } from './schema';

const API_ORIGIN = new URL(process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1')
  .origin;
const REFRESH_PATH = '/api/v1/auth/refresh';
const CSRF_HEADER = { 'X-Requested-With': 'mcs' } as const;

let refreshing: Promise<boolean> | null = null;

/**
 * Renews the staff session from the mcs_rt cookie. One refresh serves every request that expired together: the API
 * rotates the cookie, and presenting an already-rotated one revokes the whole session.
 */
export function refreshStaffSession(): Promise<boolean> {
  refreshing ??= fetch(`${API_ORIGIN}${REFRESH_PATH}`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...CSRF_HEADER },
    body: JSON.stringify({ subject: 'staff' }),
  })
    .then(async (response) => {
      if (!response.ok) {
        setStaffToken(null);
        return false;
      }
      const body = (await response.json()) as { accessToken: string };
      setStaffToken(body.accessToken);
      return true;
    })
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

function isExpired(code: string | undefined, sentToken: boolean): boolean {
  // After a reload the token is gone from memory, so the first call goes out without one while the cookie may
  // still hold a session.
  return code === 'TOKEN_INVALID' || (!sentToken && code === 'UNAUTHORIZED');
}

/** Refreshes once for a request that expired; false when the session is over. */
async function renewFor(sentWith: string | null): Promise<boolean> {
  const current = getStaffToken();
  // Another request already refreshed while this one was in flight.
  if (current !== null && sentWith !== `Bearer ${current}`) return true;
  const renewed = await refreshStaffSession();
  if (!renewed) notifyStaffSessionExpired();
  return renewed;
}

const retryable = new WeakMap<Request, Request>();

const staffAuth: Middleware = {
  onRequest({ request }) {
    request.headers.set('X-Requested-With', 'mcs');
    const token = getStaffToken();
    if (token) request.headers.set('Authorization', `Bearer ${token}`);
    retryable.set(request, request.clone());
    return request;
  },
  async onResponse({ request, response }) {
    const path = new URL(request.url).pathname;
    if (response.status !== 401 || path === REFRESH_PATH || path.endsWith('/staff/login'))
      return response;
    const body = (await response
      .clone()
      .json()
      .catch(() => null)) as { code?: string } | null;
    const sentWith = request.headers.get('Authorization');
    const copy = retryable.get(request);
    if (!copy || !isExpired(body?.code, sentWith !== null)) return response;
    if (!(await renewFor(sentWith))) return response;
    copy.headers.set('Authorization', `Bearer ${getStaffToken() ?? ''}`);
    return fetch(copy, { credentials: 'include' });
  },
};

/** Typed client for the admin: the staff token from memory, the CSRF header, one refresh on expiry. */
export const adminApi = createClient<paths>({ baseUrl: API_ORIGIN, credentials: 'include' });
adminApi.use(staffAuth);

export interface UploadOptions {
  /** Path under the API origin, e.g. `/api/v1/admin/products/{id}/images` with the id filled in. */
  path: string;
  method?: 'POST' | 'PUT';
  file: File;
  fields?: Record<string, string>;
  /** 0–100 while the file is sent. */
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
}

function send(options: UploadOptions): Promise<{ status: number; body: unknown }> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(options.method ?? 'POST', `${API_ORIGIN}${options.path}`);
    xhr.withCredentials = true;
    xhr.setRequestHeader('X-Requested-With', 'mcs');
    const token = getStaffToken();
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable)
        options.onProgress?.(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onload = () => {
      let body: unknown = null;
      try {
        body = xhr.responseText ? (JSON.parse(xhr.responseText) as unknown) : null;
      } catch {
        body = null;
      }
      resolve({ status: xhr.status, body });
    };
    xhr.onerror = () => {
      reject(
        new ApiError({
          statusCode: 0,
          code: 'NETWORK_ERROR',
          message: 'Upload failed',
          details: null,
        }),
      );
    };
    xhr.onabort = () => {
      reject(new DOMException('Upload cancelled', 'AbortError'));
    };
    options.signal?.addEventListener('abort', () => {
      xhr.abort();
    });
    const form = new FormData();
    for (const [key, value] of Object.entries(options.fields ?? {})) form.append(key, value);
    form.append('file', options.file);
    xhr.send(form);
  });
}

/**
 * Multipart upload with progress. fetch cannot report upload progress, so this uses XMLHttpRequest and repeats the
 * openapi client's refresh-once rule itself.
 */
export async function uploadWithProgress<T>(options: UploadOptions): Promise<T> {
  const sentWith = getStaffToken();
  let result = await send(options);
  if (result.status === 401) {
    const code = isApiErrorBody(result.body) ? result.body.code : undefined;
    if (
      isExpired(code, sentWith !== null) &&
      (await renewFor(sentWith ? `Bearer ${sentWith}` : null))
    ) {
      options.onProgress?.(0);
      result = await send(options);
    }
  }
  if (result.status >= 200 && result.status < 300 && result.body !== null) return result.body as T;
  if (isApiErrorBody(result.body)) throw new ApiError(result.body);
  throw new ApiError({
    statusCode: result.status,
    code: 'INTERNAL_ERROR',
    message: `Upload failed with status ${String(result.status)}`,
    details: null,
  });
}
