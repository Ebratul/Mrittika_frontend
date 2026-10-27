'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { browserApi } from '@/lib/api/browser';
import { ApiError, unwrap } from '@/lib/api/errors';
import { setAccessToken } from '@/lib/api/session';

export const CSRF = { header: { 'X-Requested-With': 'mcs' as const } };

const SIGNED_IN_KEY = 'mcs-signed-in';

/**
 * The session cookies are httpOnly, so the page cannot see them. This flag only says "this browser signed in";
 * it decides whether wishlist changes are worth sending, and grants nothing.
 */
export function hasSignedInHint(): boolean {
  try {
    return localStorage.getItem(SIGNED_IN_KEY) === '1';
  } catch {
    return false;
  }
}

export function setSignedInHint(on: boolean): void {
  try {
    if (on) localStorage.setItem(SIGNED_IN_KEY, '1');
    else localStorage.removeItem(SIGNED_IN_KEY);
  } catch {
    // Blocked storage only means wishlist changes stay on this device.
  }
}

/** The signed-in customer, or null; a 401 means no session (the client has already tried the refresh cookie). */
export function useCustomer({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: ['customer', 'me'],
    enabled,
    retry: false,
    queryFn: async ({ signal }) => {
      try {
        return unwrap(await browserApi.GET('/api/v1/customers/me', { signal }));
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          setSignedInHint(false);
          return null;
        }
        throw error;
      }
    },
  });
}

export type Customer = NonNullable<ReturnType<typeof useCustomer>['data']>;

export function useSignOut() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () =>
      browserApi.POST('/api/v1/auth/logout', { params: CSRF, body: { subject: 'customer' } }),
    onSettled: () => {
      setAccessToken(null);
      setSignedInHint(false);
      queryClient.setQueryData(['customer', 'me'], null);
      queryClient.removeQueries({
        queryKey: ['customer'],
        predicate: (query) => query.queryKey[1] !== 'me',
      });
    },
  });
}
