'use client';

import { useTranslations } from 'next-intl';
import { useCallback } from 'react';

import { adminKeys } from '@/lib/admin/query-keys';
import { useStaffSession } from '@/lib/admin/staff-session';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';

import { type DomainCode, explainRefusal } from './domain-errors';
import type { OrderStatus, StatusMove } from './types';

/** The translated sentence for a business refusal (adminOrders.errors). */
export function useRefusalMessage() {
  const t = useTranslations('adminOrders.errors');
  return useCallback((code: DomainCode) => t(code), [t]);
}

const ORDER_KEYS = [adminKeys.resource('orders'), adminKeys.resource('kitchen')] as const;

/** Moves an order one step, through the kitchen route when the role may only start cooking. */
export function useOrderMove(onDone?: () => void) {
  const t = useTranslations('adminOrders');
  const status = useTranslations('adminCommon.orderStatus');
  const refusal = useRefusalMessage();
  const { can } = useStaffSession();
  return useAdminMutation({
    mutationFn: ({ id, to }: { id: string; to: StatusMove }) =>
      explainRefusal(async () => {
        if (to === 'PREPARING' && !can('orders:write')) {
          unwrap(
            await adminApi.POST('/api/v1/kitchen/orders/{id}/preparing', {
              params: { path: { id } },
            }),
          );
          return;
        }
        unwrap(
          await adminApi.POST('/api/v1/admin/orders/{id}/status', {
            params: { path: { id } },
            body: { to },
          }),
        );
      }, refusal),
    successMessage: (_data, { to }) => t('moved', { status: status(to) }),
    invalidate: ORDER_KEYS,
    onSuccess: () => onDone?.(),
  });
}

export function useOrderCancel(onDone?: () => void) {
  const t = useTranslations('adminOrders');
  const refusal = useRefusalMessage();
  return useAdminMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      explainRefusal(
        async () =>
          unwrap(
            await adminApi.POST('/api/v1/admin/orders/{id}/cancel', {
              params: { path: { id } },
              body: { reason },
            }),
          ),
        refusal,
      ),
    successMessage: t('cancelled'),
    invalidate: ORDER_KEYS,
    onSuccess: () => onDone?.(),
  });
}

export function isStatusMove(status: OrderStatus): status is StatusMove {
  return status !== 'PENDING_CONFIRMATION' && status !== 'CANCELLED';
}
