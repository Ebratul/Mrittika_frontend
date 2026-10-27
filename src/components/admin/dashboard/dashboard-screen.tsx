'use client';

import {
  ClockIcon,
  CoinsIcon,
  PackageIcon,
  ReceiptIcon,
  TruckIcon,
  UsersThreeIcon,
} from '@phosphor-icons/react/ssr';
import { useQuery } from '@tanstack/react-query';
import { useFormatter, useLocale, useTranslations } from 'next-intl';

import { AdminEmptyState } from '@/components/admin/admin-empty-state';
import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { StatusPill, type StatusTone } from '@/components/admin/status-pill';
import { Skeleton } from '@/components/ui/skeleton';
import type { Locale } from '@/i18n/routing';
import { dhakaDay, shiftDay } from '@/lib/admin/dates';
import { adminKeys } from '@/lib/admin/query-keys';
import { useStaffSession } from '@/lib/admin/staff-session';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { formatTaka, toPaisa } from '@/lib/format';

import { ChartCard } from './chart-card';
import { KpiStrip } from './kpi-strip';
import { NetHeatmap } from './net-heatmap';
import { SalesChart } from './sales-chart';
import { StatusBars } from './status-bars';

const STATUS_TONE: Record<string, StatusTone> = {
  PENDING_CONFIRMATION: 'warning',
  CONFIRMED: 'info',
  PREPARING: 'info',
  OUT_FOR_DELIVERY: 'info',
  DELIVERED: 'success',
  CANCELLED: 'neutral',
};

const chartFallback = <Skeleton className="h-64 w-full" />;

function Figures() {
  const t = useTranslations('adminDashboard');
  const locale = useLocale() as Locale;
  const format = useFormatter();
  const query = useQuery({
    queryKey: adminKeys.dashboard(),
    queryFn: async () => unwrap(await adminApi.GET('/api/v1/admin/reports/dashboard')),
  });
  return (
    <QueryState query={query} fallback={<Skeleton className="h-28 w-full" />}>
      {(data) => (
        <div className="flex flex-col gap-6">
          <KpiStrip
            label={t('todayLabel')}
            items={[
              {
                id: 'orders',
                label: t('kpi.todayOrders'),
                value: format.number(data.today.orders),
                note: t('kpi.last7', { count: format.number(data.last7Days.orders) }),
                icon: <ReceiptIcon aria-hidden weight="duotone" className="size-5" />,
              },
              {
                id: 'sales',
                label: t('kpi.todaySales'),
                value: formatTaka(toPaisa(data.today.sales), locale),
                note: t('kpi.last30Sales', {
                  amount: formatTaka(toPaisa(data.last30Days.sales), locale),
                }),
                icon: <CoinsIcon aria-hidden weight="duotone" className="size-5" />,
              },
              {
                id: 'persons',
                label: t('kpi.personsServed'),
                value: format.number(data.today.persons),
                note: t('kpi.deliveredToday', { count: format.number(data.today.delivered) }),
                icon: <UsersThreeIcon aria-hidden weight="duotone" className="size-5" />,
              },
              {
                id: 'due',
                label: t('kpi.dueOutstanding'),
                value: formatTaka(toPaisa(data.dueOutstanding), locale),
                icon: <ClockIcon aria-hidden weight="duotone" className="size-5" />,
              },
              {
                id: 'charge',
                label: t('kpi.awaitingCharge'),
                value: format.number(data.awaitingDeliveryCharge),
                note: data.awaitingDeliveryCharge > 0 ? t('kpi.awaitingChargeNote') : undefined,
                tone: data.awaitingDeliveryCharge > 0 ? 'attention' : 'neutral',
                icon: <TruckIcon aria-hidden weight="duotone" className="size-5" />,
              },
              {
                id: 'stock',
                label: t('kpi.lowStock'),
                value: format.number(data.lowStock),
                note: data.lowStock > 0 ? t('kpi.lowStockNote') : undefined,
                tone: data.lowStock > 0 ? 'attention' : 'neutral',
                icon: <PackageIcon aria-hidden weight="duotone" className="size-5" />,
              },
            ]}
          />
          <ChartCard title={t('salesTitle')} description={t('salesDescription')}>
            <SalesChart series={data.series} />
          </ChartCard>
        </div>
      )}
    </QueryState>
  );
}

function OrdersByStatus({ from, to }: { from: string; to: string }) {
  const t = useTranslations('adminDashboard');
  const query = useQuery({
    queryKey: adminKeys.report('order-counts', { from, to }),
    queryFn: async () =>
      unwrap(
        await adminApi.GET('/api/v1/admin/orders/counts', {
          params: { query: { from, to, dateField: 'createdAt' } },
        }),
      ),
  });
  return (
    <ChartCard title={t('statusTitle')} description={t('last30')}>
      <QueryState query={query}>{(counts) => <StatusBars counts={counts} />}</QueryState>
    </ChartCard>
  );
}

function TopItems({ from, to }: { from: string; to: string }) {
  const t = useTranslations('adminDashboard');
  const locale = useLocale() as Locale;
  const format = useFormatter();
  const query = useQuery({
    queryKey: adminKeys.report('sales', { from, to }),
    queryFn: async () =>
      unwrap(
        await adminApi.GET('/api/v1/admin/reports/sales', { params: { query: { from, to } } }),
      ),
  });
  return (
    <ChartCard title={t('topItemsTitle')} description={t('last30')}>
      <QueryState query={query}>
        {(sales) =>
          sales.byItem.length === 0 ? (
            <AdminEmptyState title={t('noSales')} />
          ) : (
            <ol className="flex flex-col">
              {sales.byItem.slice(0, 6).map((item, index) => (
                <li
                  key={item.nameBn}
                  className="flex items-baseline gap-3 border-t border-line py-2 first:border-t-0"
                >
                  <span className="w-5 text-sm font-semibold text-ink-muted tabular">
                    {format.number(index + 1)}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-medium">{item.nameBn}</span>
                  <span className="text-sm text-ink-muted tabular">
                    {t('qty', { count: item.quantity })}
                  </span>
                  <span className="w-24 text-right font-semibold tabular">
                    {formatTaka(toPaisa(item.revenue), locale)}
                  </span>
                </li>
              ))}
            </ol>
          )
        }
      </QueryState>
    </ChartCard>
  );
}

function RecentOrders() {
  const t = useTranslations('adminDashboard');
  const status = useTranslations('adminCommon.orderStatus');
  const locale = useLocale() as Locale;
  const format = useFormatter();
  const query = useQuery({
    queryKey: adminKeys.list('orders', { recent: true }),
    queryFn: async () =>
      unwrap(
        await adminApi.GET('/api/v1/admin/orders', {
          params: { query: { page: 1, pageSize: 9, dateField: 'createdAt' } },
        }),
      ),
  });
  return (
    <ChartCard title={t('recentTitle')}>
      <QueryState query={query}>
        {(page) =>
          page.data.length === 0 ? (
            <AdminEmptyState title={t('noOrders')} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <caption className="sr-only">{t('recentTitle')}</caption>
                <thead className="text-left text-ink-muted">
                  <tr>
                    <th scope="col" className="py-2 pr-3 font-semibold">
                      {t('orderNo')}
                    </th>
                    <th scope="col" className="py-2 pr-3 font-semibold">
                      {t('customer')}
                    </th>
                    <th scope="col" className="hidden py-2 pr-3 font-semibold sm:table-cell">
                      {t('placedAt')}
                    </th>
                    <th scope="col" className="py-2 pr-3 font-semibold">
                      {t('status')}
                    </th>
                    <th scope="col" className="py-2 text-right font-semibold">
                      {t('total')}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {page.data.slice(0, 6).map((order) => (
                    <tr key={order.id} className="border-t border-line">
                      <td className="py-2 pr-3 font-semibold tabular">{order.orderNo}</td>
                      <td className="max-w-40 truncate py-2 pr-3">{order.contactName}</td>
                      <td className="hidden py-2 pr-3 text-ink-muted sm:table-cell">
                        {format.dateTime(new Date(order.createdAt), {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                          timeZone: 'Asia/Dhaka',
                        })}
                      </td>
                      <td className="py-2 pr-3">
                        <StatusPill tone={STATUS_TONE[order.status] ?? 'neutral'}>
                          {status(order.status)}
                        </StatusPill>
                      </td>
                      <td className="py-2 text-right tabular">
                        {formatTaka(toPaisa(order.total), locale)}
                        {order.deliveryChargePending ? (
                          <span className="block text-xs text-turmeric-800">
                            {t('chargePending')}
                          </span>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }
      </QueryState>
    </ChartCard>
  );
}

function MonthNet({ month }: { month: string }) {
  const t = useTranslations('adminDashboard');
  const format = useFormatter();
  const query = useQuery({
    queryKey: adminKeys.report('daily-accounts', { month }),
    queryFn: async () =>
      unwrap(
        await adminApi.GET('/api/v1/admin/reports/daily-accounts', {
          params: { query: { month, format: 'json' } },
        }),
      ),
  });
  return (
    <ChartCard
      title={t('heatmapTitle')}
      description={format.dateTime(new Date(`${month}-15T00:00:00Z`), {
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      })}
    >
      <QueryState query={query} fallback={chartFallback}>
        {(report) => <NetHeatmap month={month} days={report.days} />}
      </QueryState>
    </ChartCard>
  );
}

/** What the owner checks first each morning; each panel appears only for roles that may read it. */
export function DashboardScreen() {
  const t = useTranslations('adminDashboard');
  const { user, can } = useStaffSession();
  const today = dhakaDay();
  const from = shiftDay(today, -29);
  const reports = can('reports:read');
  const orders = can('orders:read');

  return (
    <>
      <PageHeader
        title={user ? t('greeting', { name: user.name }) : t('title')}
        description={t('intro')}
      />
      {!reports && !orders ? (
        <AdminEmptyState title={t('nothingForRole')} body={t('nothingForRoleBody')} />
      ) : (
        <div className="flex flex-col gap-6">
          {reports ? <Figures /> : null}
          <div className="grid gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            {orders ? <RecentOrders /> : null}
            {orders ? <OrdersByStatus from={from} to={today} /> : null}
          </div>
          {reports ? (
            <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
              <MonthNet month={today.slice(0, 7)} />
              <TopItems from={from} to={today} />
            </div>
          ) : null}
        </div>
      )}
    </>
  );
}
