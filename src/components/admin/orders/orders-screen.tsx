'use client';

import { KanbanIcon, ListIcon, PlusIcon } from '@phosphor-icons/react/ssr';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { useCallback, useMemo, useState } from 'react';

import { AdminEmptyState } from '@/components/admin/admin-empty-state';
import { DataTable, type DataTableColumn } from '@/components/admin/data-table';
import { PageHeader } from '@/components/admin/page-header';
import { StatusPill } from '@/components/admin/status-pill';
import { ToggleField } from '@/components/admin/toggle-field';
import { buttonClasses } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { ORDER_STATUS_TONE, PAYMENT_STATUS_TONE } from '@/lib/admin/orders/tones';
import { type AdminOrderRow, ORDER_STATUSES, type OrderStatus } from '@/lib/admin/orders/types';
import { useNewOrderAlert } from '@/lib/admin/orders/use-new-order-alert';
import { adminKeys } from '@/lib/admin/query-keys';
import { useStaffSession } from '@/lib/admin/staff-session';
import { useDebounced } from '@/lib/admin/use-debounced';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { cn } from '@/lib/cn';
import { formatDateTime, formatTaka, toPaisa } from '@/lib/format';

import { EMPTY_FILTERS, filterQuery, OrderFilters, type OrderFilterValues } from './order-filters';
import { NEW_ORDER_HREF, orderHref } from './order-links';
import { OrdersBoard } from './orders-board';

const PAGE_SIZE = 24;
const BOARD_SIZE = 50;

type View = 'list' | 'board';

export function OrdersScreen() {
  const t = useTranslations('adminOrders');
  const status = useTranslations('adminCommon.orderStatus');
  const locale = useLocale() as Locale;
  const toast = useToast();
  const { can } = useStaffSession();
  const [view, setView] = useState<View>('list');
  const [tab, setTab] = useState<OrderStatus | 'ALL'>('ALL');
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<OrderFilterValues>(EMPTY_FILTERS);
  const q = useDebounced(filters.search.trim());
  const base = useMemo(() => filterQuery(filters, q), [filters, q]);

  const onNew = useCallback(
    (rows: AdminOrderRow[]) => {
      const [first] = rows;
      if (first) toast(t('alert.newOrders', { count: rows.length, orderNo: first.orderNo }));
    },
    [toast, t],
  );
  const { soundOn, toggleSound } = useNewOrderAlert(onNew);

  const counts = useQuery({
    queryKey: [...adminKeys.resource('orders'), 'counts', base],
    queryFn: async () =>
      unwrap(await adminApi.GET('/api/v1/admin/orders/counts', { params: { query: base } })),
    placeholderData: keepPreviousData,
  });
  const listParams = useMemo(
    () =>
      view === 'board'
        ? { ...base, page: 1, pageSize: BOARD_SIZE }
        : { ...base, page, pageSize: PAGE_SIZE, ...(tab === 'ALL' ? {} : { status: tab }) },
    [view, base, page, tab],
  );
  const orders = useQuery({
    queryKey: adminKeys.list('orders', listParams),
    queryFn: async () =>
      unwrap(await adminApi.GET('/api/v1/admin/orders', { params: { query: listParams } })),
    placeholderData: keepPreviousData,
  });

  const countOf = (key: OrderStatus | 'ALL') => {
    const data = counts.data as Partial<Record<OrderStatus, number>> | undefined;
    if (!data) return null;
    if (key !== 'ALL') return data[key] ?? 0;
    return ORDER_STATUSES.reduce((sum, value) => sum + (data[value] ?? 0), 0);
  };

  const columns = useMemo<DataTableColumn<AdminOrderRow>[]>(
    () => [
      {
        id: 'orderNo',
        header: t('columns.orderNo'),
        cell: (order) => (
          <Link
            href={orderHref(order.id)}
            className="font-semibold whitespace-nowrap text-primary tabular underline-offset-2 hover:underline"
          >
            {order.orderNo}
          </Link>
        ),
        csv: (order) => order.orderNo,
      },
      {
        id: 'customer',
        header: t('columns.customer'),
        cell: (order) => <span className="block max-w-48 truncate">{order.contactName}</span>,
        csv: (order) => order.contactName,
      },
      {
        id: 'scheduledAt',
        header: t('columns.scheduledAt'),
        hideOnMobile: true,
        cell: (order) =>
          order.scheduledAt ? (
            <span className="whitespace-nowrap">{formatDateTime(order.scheduledAt, locale)}</span>
          ) : (
            '—'
          ),
        csv: (order) => order.scheduledAt,
      },
      {
        id: 'zone',
        header: t('columns.zone'),
        hideOnMobile: true,
        cell: (order) => order.zoneName ?? '—',
        csv: (order) => order.zoneName,
      },
      {
        id: 'rider',
        header: t('columns.rider'),
        hideOnMobile: true,
        cell: (order) => order.riderName ?? '—',
        csv: (order) => order.riderName,
      },
      {
        id: 'status',
        header: t('columns.status'),
        cell: (order) => (
          <StatusPill tone={ORDER_STATUS_TONE[order.status]}>{status(order.status)}</StatusPill>
        ),
        csv: (order) => order.status,
      },
      {
        id: 'payment',
        header: t('columns.payment'),
        hideOnMobile: true,
        cell: (order) => (
          <StatusPill tone={PAYMENT_STATUS_TONE[order.paymentStatus]}>
            {t(`paymentStatus.${order.paymentStatus}`)}
          </StatusPill>
        ),
        csv: (order) => order.paymentStatus,
      },
      {
        id: 'total',
        header: t('columns.total'),
        align: 'end',
        cell: (order) => (
          <span className="whitespace-nowrap">
            {formatTaka(toPaisa(order.total), locale)}
            {order.deliveryChargePending ? (
              <span className="block text-xs text-turmeric-800">{t('chargePending')}</span>
            ) : null}
          </span>
        ),
        csv: (order) => order.total,
      },
      {
        id: 'due',
        header: t('columns.due'),
        align: 'end',
        hideOnMobile: true,
        cell: (order) => formatTaka(toPaisa(order.due), locale),
        csv: (order) => order.due,
      },
    ],
    [t, status, locale],
  );

  const tabs: (OrderStatus | 'ALL')[] = ['ALL', ...ORDER_STATUSES];

  return (
    <>
      <PageHeader
        title={t('title')}
        description={t('intro')}
        actions={
          <>
            <div className="rounded-sm border border-line px-3 py-2">
              <ToggleField label={t('alert.sound')} checked={soundOn} onChange={toggleSound} />
            </div>
            {can('orders:write') ? (
              <Link href={NEW_ORDER_HREF} className={buttonClasses('primary')}>
                <PlusIcon aria-hidden className="size-5" />
                {t('newOrder')}
              </Link>
            ) : null}
          </>
        }
      />
      <div className="flex flex-col gap-4">
        <OrderFilters
          values={filters}
          onChange={(next) => {
            setFilters(next);
            setPage(1);
          }}
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          {view === 'list' ? (
            <div role="group" aria-label={t('statusTabs')} className="flex flex-wrap gap-1">
              {tabs.map((key) => {
                const count = countOf(key);
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={tab === key}
                    onClick={() => {
                      setTab(key);
                      setPage(1);
                    }}
                    className={cn(
                      'inline-flex min-h-11 items-center gap-2 rounded-sm border px-3 text-sm font-semibold',
                      tab === key
                        ? 'border-primary bg-primary text-on-primary'
                        : 'border-line-strong bg-surface text-ink hover:border-primary',
                    )}
                  >
                    {key === 'ALL' ? t('all') : status(key)}
                    {count !== null ? <span className="tabular">{count}</span> : null}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-ink-muted">{t('board.hint')}</p>
          )}
          <div role="group" aria-label={t('view')} className="flex gap-1">
            {(
              [
                ['list', ListIcon],
                ['board', KanbanIcon],
              ] as const
            ).map(([key, Icon]) => (
              <button
                key={key}
                type="button"
                aria-pressed={view === key}
                onClick={() => {
                  setView(key);
                }}
                className={cn(
                  'inline-flex min-h-11 items-center gap-2 rounded-sm border px-3 text-sm font-semibold',
                  view === key
                    ? 'border-primary text-primary'
                    : 'border-line-strong text-ink hover:border-primary',
                )}
              >
                <Icon aria-hidden weight="duotone" className="size-5" />
                {t(`views.${key}`)}
              </button>
            ))}
          </div>
        </div>
        {view === 'board' ? (
          <OrdersBoard orders={orders.data?.data ?? []} counts={counts.data} />
        ) : (
          <DataTable
            caption={t('title')}
            columns={columns}
            rows={orders.data?.data ?? []}
            getRowId={(order) => order.id}
            isLoading={orders.isPending}
            csvFilename="orders.csv"
            pagination={{
              page,
              pageSize: PAGE_SIZE,
              total: orders.data?.meta.total ?? 0,
              onPageChange: setPage,
            }}
            empty={<AdminEmptyState title={t('empty')} body={t('emptyBody')} />}
          />
        )}
      </div>
    </>
  );
}
