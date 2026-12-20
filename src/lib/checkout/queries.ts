'use client';

import { useQuery } from '@tanstack/react-query';

import type { Locale } from '@/i18n/routing';
import { browserApi } from '@/lib/api/browser';
import { unwrap } from '@/lib/api/errors';

import { readCheckoutSettings } from './settings';

export function useCheckoutSettings() {
  const query = useQuery({
    queryKey: ['site-settings'],
    queryFn: async ({ signal }) =>
      unwrap(await browserApi.GET('/api/v1/site-settings', { signal })),
  });
  const methods = useQuery({
    queryKey: ['payment-methods'],
    queryFn: async ({ signal }) =>
      unwrap(await browserApi.GET('/api/v1/payments/methods', { signal })),
  });
  return { ...query, settings: readCheckoutSettings(query.data, methods.data) };
}

export function useDeliveryZones(locale: Locale) {
  return useQuery({
    queryKey: ['delivery-zones', locale],
    queryFn: async ({ signal }) =>
      unwrap(
        await browserApi.GET('/api/v1/delivery-zones', { params: { query: { locale } }, signal }),
      )
        .filter((zone) => zone.isActive)
        .sort((a, b) => a.sortOrder - b.sortOrder),
  });
}

export type TrackedOrder = Awaited<ReturnType<typeof fetchTrackedOrder>>;

export async function fetchTrackedOrder(
  orderNo: string,
  phone: string,
  locale: Locale,
  signal?: AbortSignal,
) {
  return unwrap(
    await browserApi.GET('/api/v1/orders/track', {
      params: { query: { orderNo, phone, locale } },
      signal,
    }),
  );
}
