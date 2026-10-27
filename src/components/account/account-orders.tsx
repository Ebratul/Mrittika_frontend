'use client';

import { ArrowCounterClockwiseIcon } from '@phosphor-icons/react/ssr';
import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { browserApi } from '@/lib/api/browser';
import { unwrap } from '@/lib/api/errors';
import { formatDate, formatTaka, toPaisa } from '@/lib/format';
import { Routes } from '@/lib/routes';

import { useReorder } from './use-reorder';

export function AccountOrders() {
  const t = useTranslations('account');
  const locale = useLocale() as Locale;
  const reorder = useReorder();

  const orders = useQuery({
    queryKey: ['customer', 'orders'],
    queryFn: async ({ signal }) =>
      unwrap(
        await browserApi.GET('/api/v1/customers/me/orders', {
          params: { query: { pageSize: 12 } },
          signal,
        }),
      ),
  });

  if (orders.isPending) return <Skeleton className="h-32" />;
  if (orders.isError) return <p className="text-danger">{t('errors.generic')}</p>;
  if (orders.data.data.length === 0) return <p className="text-ink-muted">{t('noOrders')}</p>;

  return (
    <ul className="flex flex-col divide-y divide-line rounded-md border border-line bg-surface">
      {orders.data.data.map((order) => (
        <li key={order.orderNo} className="flex flex-wrap items-center gap-x-6 gap-y-2 p-4">
          <Link
            href={Routes.accountOrder(order.orderNo)}
            className="inline-flex min-h-11 items-center font-semibold text-primary tabular hover:underline"
          >
            {order.orderNo}
          </Link>
          <span className="text-sm text-ink-muted">{formatDate(order.createdAt, locale)}</span>
          <span className="text-sm text-ink-muted">{t('items', { count: order.itemCount })}</span>
          <span className="rounded-full bg-tint px-2.5 py-0.5 text-sm font-semibold">
            {t(`status.${order.status}`)}
          </span>
          <span className="ml-auto text-right font-semibold tabular">
            {formatTaka(toPaisa(order.total), locale)}
            {order.deliveryChargePending ? (
              <span className="block text-xs font-normal text-ink-muted">
                {t('deliveryPending')}
              </span>
            ) : null}
          </span>
          <Button
            variant="secondary"
            disabled={reorder.isPending}
            onClick={() => {
              reorder.mutate(order.orderNo);
            }}
            aria-label={`${t('reorder')}: ${order.orderNo}`}
          >
            <ArrowCounterClockwiseIcon aria-hidden weight="duotone" className="size-5" />
            {t('reorder')}
          </Button>
        </li>
      ))}
    </ul>
  );
}
