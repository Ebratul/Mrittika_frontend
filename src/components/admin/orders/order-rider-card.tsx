'use client';

import { PhoneIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { isOpenOrder } from '@/lib/admin/orders/transitions';
import type { AdminOrder } from '@/lib/admin/orders/types';
import { useRiders } from '@/lib/admin/orders/use-zones';
import { adminKeys } from '@/lib/admin/query-keys';
import { useStaffSession } from '@/lib/admin/staff-session';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';

import { Panel } from './panel';

export function OrderRiderCard({ order }: { order: AdminOrder }) {
  const t = useTranslations('adminOrders.rider');
  const { can } = useStaffSession();
  const editable = can(['orders:write', 'riders:write']) && isOpenOrder(order.status);
  const riders = useRiders(editable);
  const [riderId, setRiderId] = useState(order.rider?.id ?? '');
  const assign = useAdminMutation({
    mutationFn: async (id: string) =>
      unwrap(
        await adminApi.PUT('/api/v1/admin/orders/{id}/rider', {
          params: { path: { id: order.id } },
          body: { riderId: id },
        }),
      ),
    successMessage: t('assigned'),
    invalidate: [adminKeys.resource('orders')],
  });
  const unassign = useAdminMutation({
    mutationFn: async () =>
      unwrap(
        await adminApi.DELETE('/api/v1/admin/orders/{id}/rider', {
          params: { path: { id: order.id } },
        }),
      ),
    successMessage: t('unassigned'),
    invalidate: [adminKeys.resource('orders')],
    onSuccess: () => {
      setRiderId('');
    },
  });
  const options = (riders.data ?? [])
    .filter((rider) => rider.isActive || rider.id === order.rider?.id)
    .map((rider) => ({ value: rider.id, label: rider.name }));

  return (
    <Panel title={t('title')}>
      {order.rider ? (
        <p className="mb-3 flex flex-wrap items-center gap-2">
          <span className="font-semibold">{order.rider.name}</span>
          {order.rider.phone ? (
            <a
              href={`tel:${order.rider.phone}`}
              className="inline-flex min-h-11 items-center gap-1 text-primary underline-offset-2 hover:underline"
            >
              <PhoneIcon aria-hidden weight="duotone" className="size-5" />
              {order.rider.phone}
            </a>
          ) : null}
        </p>
      ) : (
        <p className="mb-3 text-ink-muted">{t('none')}</p>
      )}
      {editable ? (
        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (riderId) assign.mutate(riderId);
          }}
        >
          <div className="min-w-48 flex-1">
            <Select
              label={t('choose')}
              placeholder={t('choosePlaceholder')}
              options={options}
              value={riderId}
              onChange={(event) => {
                setRiderId(event.target.value);
              }}
            />
          </div>
          <Button
            type="submit"
            disabled={!riderId || riderId === order.rider?.id || assign.isPending}
          >
            {t('assign')}
          </Button>
          {order.rider ? (
            <Button
              variant="ghost"
              disabled={unassign.isPending}
              onClick={() => {
                unassign.mutate();
              }}
            >
              {t('unassign')}
            </Button>
          ) : null}
        </form>
      ) : null}
    </Panel>
  );
}
