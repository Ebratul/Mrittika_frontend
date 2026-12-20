'use client';

import { ChefHatIcon, FilePdfIcon } from '@phosphor-icons/react/ssr';
import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';

import { AdminEmptyState } from '@/components/admin/admin-empty-state';
import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { StatusPill } from '@/components/admin/status-pill';
import { Button } from '@/components/ui/button';
import type { Locale } from '@/i18n/routing';
import { ORDER_STATUS_TONE } from '@/lib/admin/orders/tones';
import { useOpenPdf } from '@/lib/admin/orders/use-open-pdf';
import { useOrderMove } from '@/lib/admin/orders/use-order-actions';
import { adminKeys } from '@/lib/admin/query-keys';
import { useStaffSession } from '@/lib/admin/staff-session';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { formatDateTime } from '@/lib/format';

/** Today's confirmed and cooking orders; the kitchen starts one with a tap and prints its ticket. */
export function KitchenScreen() {
  const t = useTranslations('adminKitchen');
  const status = useTranslations('adminCommon.orderStatus');
  const locale = useLocale() as Locale;
  const { can } = useStaffSession();
  const pdf = useOpenPdf();
  const move = useOrderMove();
  const orders = useQuery({
    queryKey: adminKeys.list('kitchen'),
    queryFn: async () => unwrap(await adminApi.GET('/api/v1/kitchen/orders')),
    refetchInterval: 30_000,
  });

  return (
    <>
      <PageHeader title={t('title')} description={t('intro')} />
      <QueryState query={orders}>
        {(rows) =>
          rows.length === 0 ? (
            <AdminEmptyState
              title={t('empty')}
              icon={<ChefHatIcon aria-hidden weight="duotone" className="size-7" />}
            />
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {rows.map((order) => (
                <li
                  key={order.id}
                  className="flex flex-col gap-3 rounded-md border border-line bg-surface p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-lg font-semibold tabular">{order.orderNo}</span>
                    <StatusPill tone={ORDER_STATUS_TONE[order.status]}>
                      {status(order.status)}
                    </StatusPill>
                  </div>
                  <p className="text-sm text-ink-muted">
                    {order.scheduledAt ? formatDateTime(order.scheduledAt, locale) : t('noTime')}
                    {order.zoneName ? ` · ${order.zoneName}` : ''}
                  </p>
                  <ul className="flex flex-col gap-1">
                    {order.items.map((item, index) => (
                      <li key={`${item.nameBn}-${String(index)}`} className="font-semibold">
                        {item.quantity} × {item.nameBn}
                        {item.variantLabelBn ? ` · ${item.variantLabelBn}` : ''}
                      </li>
                    ))}
                  </ul>
                  {order.notes ? (
                    <p className="rounded-sm bg-turmeric-50 px-3 py-2 text-sm text-turmeric-900">
                      {order.notes}
                    </p>
                  ) : null}
                  <div className="mt-auto flex flex-wrap gap-2">
                    {order.status === 'CONFIRMED' && can('orders:prepare') ? (
                      <Button
                        disabled={move.isPending}
                        onClick={() => {
                          move.mutate({ id: order.id, to: 'PREPARING' });
                        }}
                      >
                        {t('startPreparing')}
                      </Button>
                    ) : null}
                    <Button
                      variant="secondary"
                      disabled={pdf.busy}
                      onClick={() => {
                        pdf.open({ kind: 'kitchenTicket', orderId: order.id });
                      }}
                    >
                      <FilePdfIcon aria-hidden weight="duotone" className="size-5" />
                      {t('ticket')}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )
        }
      </QueryState>
    </>
  );
}
