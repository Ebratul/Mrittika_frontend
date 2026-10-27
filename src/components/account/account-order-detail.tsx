'use client';

import { ArrowCounterClockwiseIcon, ArrowLeftIcon } from '@phosphor-icons/react/ssr';
import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';

import { OrderStatus } from '@/components/track/order-status';
import { Button, buttonClasses } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { useCustomer } from '@/lib/account/session';
import { browserApi } from '@/lib/api/browser';
import { ApiError, unwrap } from '@/lib/api/errors';
import { Routes } from '@/lib/routes';

import { useReorder } from './use-reorder';

export function AccountOrderDetail({ orderNo }: { orderNo: string }) {
  const t = useTranslations('account');
  const locale = useLocale() as Locale;
  const me = useCustomer();
  const reorder = useReorder();
  const order = useQuery({
    queryKey: ['customer', 'order', orderNo, locale],
    enabled: Boolean(me.data),
    queryFn: async ({ signal }) =>
      unwrap(
        await browserApi.GET('/api/v1/customers/me/orders/{orderNo}', {
          params: { path: { orderNo }, query: { locale } },
          signal,
        }),
      ),
  });

  const back = (
    <Link href={Routes.account} className={buttonClasses('ghost', 'md', 'self-start')}>
      <ArrowLeftIcon aria-hidden weight="bold" className="size-5" />
      {t('backToOrders')}
    </Link>
  );

  if (me.isPending) return <Skeleton className="h-64" />;
  if (!me.data)
    return (
      <div className="flex flex-col items-start gap-3">
        <p>{t('signInFirst')}</p>
        <Link href={Routes.account} className={buttonClasses('primary')}>
          {t('verify')}
        </Link>
      </div>
    );
  if (order.isPending) return <Skeleton className="h-64" />;
  if (order.isError)
    return (
      <div className="flex flex-col gap-4">
        {back}
        <p role="alert">
          {order.error instanceof ApiError && order.error.status === 404
            ? t('orderNotFound')
            : t('errors.generic')}
        </p>
      </div>
    );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {back}
        <Button
          variant="secondary"
          disabled={reorder.isPending}
          onClick={() => {
            reorder.mutate(orderNo);
          }}
        >
          <ArrowCounterClockwiseIcon aria-hidden weight="duotone" className="size-5" />
          {t('reorder')}
        </Button>
      </div>
      <OrderStatus order={order.data} />
    </div>
  );
}
