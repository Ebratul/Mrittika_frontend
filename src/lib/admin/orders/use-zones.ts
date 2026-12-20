'use client';

import { useQuery } from '@tanstack/react-query';
import { useLocale } from 'next-intl';

import { adminKeys } from '@/lib/admin/query-keys';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';

/** Active delivery zones from the public list, which every staff role may read. */
export function useZones() {
  const locale = useLocale() === 'en' ? 'en' : 'bn';
  return useQuery({
    queryKey: adminKeys.list('zones-public', { locale }),
    queryFn: async () =>
      unwrap(await adminApi.GET('/api/v1/delivery-zones', { params: { query: { locale } } })),
    staleTime: 10 * 60_000,
  });
}

/** Riders for assignment and filters; only roles with riders:write may list them. */
export function useRiders(enabled: boolean) {
  return useQuery({
    queryKey: adminKeys.list('riders'),
    queryFn: async () => unwrap(await adminApi.GET('/api/v1/admin/riders')),
    enabled,
    staleTime: 5 * 60_000,
  });
}
