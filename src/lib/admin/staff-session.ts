'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import { hasPermissions, type StaffPermission } from '@/lib/admin/permissions';
import { adminKeys } from '@/lib/admin/query-keys';
import { adminApi, refreshStaffSession } from '@/lib/api/admin-browser';
import { getStaffToken, setStaffToken } from '@/lib/api/admin-session';
import { ApiError, unwrap } from '@/lib/api/errors';
import type { paths } from '@/lib/api/schema';

type Me = paths['/api/v1/auth/me']['get']['responses'][200]['content']['application/json'];
export type StaffUser = Extract<Me, { kind: 'staff' }>;
export type StaffLoginUser =
  paths['/api/v1/auth/staff/login']['post']['responses'][200]['content']['application/json']['user'];

const signedOut = () =>
  new ApiError({ statusCode: 401, code: 'UNAUTHORIZED', message: 'Not signed in', details: null });

/** The signed-in staff member: the token in memory, or one refresh from the mcs_rt cookie, then /auth/me. */
export async function loadStaffUser(): Promise<StaffUser> {
  if (!getStaffToken() && !(await refreshStaffSession())) throw signedOut();
  const me = unwrap(await adminApi.GET('/api/v1/auth/me'));
  if (me.kind !== 'staff') throw signedOut();
  return me;
}

export function staffUserFromLogin(user: StaffLoginUser): StaffUser {
  return { ...user, kind: 'staff' };
}

export function useStaffSession() {
  const query = useQuery({
    queryKey: adminKeys.me(),
    queryFn: loadStaffUser,
    retry: false,
    staleTime: 5 * 60_000,
  });
  const user = query.data ?? null;
  const can = useCallback(
    (required?: StaffPermission | readonly StaffPermission[]) =>
      user !== null && hasPermissions(user.permissions, required),
    [user],
  );
  return { user, can, isPending: query.isPending, error: query.error };
}

/** Ends the session on the API, then forgets the token and every cached admin answer. */
export function useSignOut() {
  const client = useQueryClient();
  return useCallback(async () => {
    await adminApi
      .POST('/api/v1/auth/logout', {
        params: { header: { 'X-Requested-With': 'mcs' } },
        body: { subject: 'staff' },
      })
      .catch(() => undefined);
    setStaffToken(null);
    client.removeQueries({ queryKey: adminKeys.all });
  }, [client]);
}
