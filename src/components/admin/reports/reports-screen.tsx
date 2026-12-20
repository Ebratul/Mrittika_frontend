'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { type ReactNode, useMemo, useState } from 'react';

import { RangeFilter } from '@/components/admin/accounts/range-filter';
import { AdminEmptyState } from '@/components/admin/admin-empty-state';
import { DataTable, type DataTableColumn } from '@/components/admin/data-table';
import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { EXPENSE_CATEGORIES, PURCHASE_CATEGORIES } from '@/lib/admin/accounts/enums';
import type { ProfitLoss, RiderReport, SalesReport, ZoneReport } from '@/lib/admin/accounts/types';
import { useAmounts } from '@/lib/admin/accounts/use-money';
import { dhakaDay } from '@/lib/admin/dates';
import { adminKeys } from '@/lib/admin/query-keys';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { toPaisa } from '@/lib/format';

const REPORTS = ['profitLoss', 'sales', 'riders', 'zones'] as const;
type ReportId = (typeof REPORTS)[number];

interface Range {
  from: string;
  to: string;
}

interface Line {
  id: string;
  label: string;
  amount: string;
  emphasis?: boolean;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function ProfitLossView({ report, range }: { report: ProfitLoss; range: Range }) {
  const t = useTranslations('adminReports.profitLoss');
  const labels = useTranslations('adminAccounts');
  const { money } = useAmounts();
  const lines: Line[] = [
    { id: 'sales', label: t('sales'), amount: report.sales, emphasis: true },
    { id: 'foodSales', label: t('foodSales'), amount: report.foodSales },
    { id: 'deliveryCharges', label: t('deliveryCharges'), amount: report.deliveryCharges },
    ...PURCHASE_CATEGORIES.flatMap((code) => {
      const amount = report.purchases[code] ?? '0';
      return toPaisa(amount) === 0
        ? []
        : [
            {
              id: `p-${code}`,
              label: `${t('purchase')}: ${labels(`purchaseCategory.${code}`)}`,
              amount,
            },
          ];
    }),
    {
      id: 'purchaseTotal',
      label: t('purchaseTotal'),
      amount: report.purchaseTotal,
      emphasis: true,
    },
    { id: 'grossProfit', label: t('grossProfit'), amount: report.grossProfit, emphasis: true },
    ...EXPENSE_CATEGORIES.flatMap((code) => {
      const amount = report.expenses[code] ?? '0';
      return toPaisa(amount) === 0
        ? []
        : [
            {
              id: `e-${code}`,
              label: `${t('expense')}: ${labels(`expenseCategory.${code}`)}`,
              amount,
            },
          ];
    }),
    { id: 'expenseTotal', label: t('expenseTotal'), amount: report.expenseTotal, emphasis: true },
    { id: 'netProfit', label: t('netProfit'), amount: report.netProfit, emphasis: true },
    { id: 'riderPayouts', label: t('riderPayouts'), amount: report.riderPayouts },
  ];
  const columns: DataTableColumn<Line>[] = [
    {
      id: 'label',
      header: t('line'),
      cell: (line) => (
        <span className={line.emphasis ? 'font-semibold' : undefined}>{line.label}</span>
      ),
      csv: (line) => line.label,
    },
    {
      id: 'amount',
      header: t('amount'),
      align: 'end',
      cell: (line) => (
        <span
          className={
            line.emphasis
              ? toPaisa(line.amount) < 0
                ? 'font-semibold text-danger'
                : 'font-semibold'
              : undefined
          }
        >
          {money(line.amount)}
        </span>
      ),
      csv: (line) => line.amount,
    },
  ];
  return (
    <Section title={t('title')}>
      <p className="text-ink-muted">
        {t('counts', { orders: report.orders, persons: report.persons })} {t('note')}
      </p>
      <DataTable
        caption={t('title')}
        columns={columns}
        rows={lines}
        getRowId={(line) => line.id}
        csvFilename={`profit-loss-${range.from}-${range.to}.csv`}
      />
    </Section>
  );
}

function SalesView({ report, range }: { report: SalesReport; range: Range }) {
  const t = useTranslations('adminReports.sales');
  const { money } = useAmounts();
  type Item = SalesReport['byItem'][number];
  type Category = SalesReport['byCategory'][number];
  const itemColumns: DataTableColumn<Item>[] = [
    {
      id: 'name',
      header: t('item'),
      cell: (row) => <span className="font-semibold">{row.nameBn}</span>,
      csv: (row) => row.nameBn,
    },
    {
      id: 'quantity',
      header: t('quantity'),
      align: 'end',
      cell: (row) => row.quantity,
      csv: (row) => row.quantity,
    },
    {
      id: 'persons',
      header: t('persons'),
      align: 'end',
      hideOnMobile: true,
      cell: (row) => row.persons,
      csv: (row) => row.persons,
    },
    {
      id: 'orders',
      header: t('orders'),
      align: 'end',
      hideOnMobile: true,
      cell: (row) => row.orders,
      csv: (row) => row.orders,
    },
    {
      id: 'revenue',
      header: t('revenue'),
      align: 'end',
      cell: (row) => money(row.revenue),
      csv: (row) => row.revenue,
    },
  ];
  const categoryColumns: DataTableColumn<Category>[] = [
    {
      id: 'name',
      header: t('category'),
      cell: (row) => <span className="font-semibold">{row.categoryBn}</span>,
      csv: (row) => row.categoryBn,
    },
    {
      id: 'quantity',
      header: t('quantity'),
      align: 'end',
      cell: (row) => row.quantity,
      csv: (row) => row.quantity,
    },
    {
      id: 'revenue',
      header: t('revenue'),
      align: 'end',
      cell: (row) => money(row.revenue),
      csv: (row) => row.revenue,
    },
  ];
  return (
    <div className="flex flex-col gap-6">
      <Section title={t('byCategory')}>
        <DataTable
          caption={t('byCategory')}
          columns={categoryColumns}
          rows={report.byCategory}
          getRowId={(row) => row.categoryBn}
          csvFilename={`sales-by-category-${range.from}-${range.to}.csv`}
          empty={<AdminEmptyState title={t('empty')} />}
        />
      </Section>
      <Section title={t('byItem')}>
        <DataTable
          caption={t('byItem')}
          columns={itemColumns}
          rows={report.byItem}
          getRowId={(row) => row.nameBn}
          csvFilename={`sales-by-item-${range.from}-${range.to}.csv`}
          empty={<AdminEmptyState title={t('empty')} />}
        />
      </Section>
    </div>
  );
}

function RidersView({ report, range }: { report: RiderReport; range: Range }) {
  const t = useTranslations('adminReports.riders');
  const { money } = useAmounts();
  type Row = RiderReport['riders'][number];
  const columns: DataTableColumn<Row>[] = [
    {
      id: 'name',
      header: t('rider'),
      cell: (row) => <span className="font-semibold">{row.name}</span>,
      csv: (row) => row.name,
    },
    {
      id: 'delivered',
      header: t('delivered'),
      align: 'end',
      cell: (row) => row.delivered,
      csv: (row) => row.delivered,
    },
    {
      id: 'cash',
      header: t('cashCollected'),
      align: 'end',
      cell: (row) => money(row.cashCollected),
      csv: (row) => row.cashCollected,
    },
    {
      id: 'dc',
      header: t('deliveryCharges'),
      align: 'end',
      hideOnMobile: true,
      cell: (row) => money(row.deliveryCharges),
      csv: (row) => row.deliveryCharges,
    },
    {
      id: 'payouts',
      header: t('payouts'),
      align: 'end',
      cell: (row) => money(row.payouts),
      csv: (row) => row.payouts,
    },
  ];
  return (
    <Section title={t('title')}>
      <DataTable
        caption={t('title')}
        columns={columns}
        rows={report.riders}
        getRowId={(row) => row.riderId}
        csvFilename={`riders-${range.from}-${range.to}.csv`}
        empty={<AdminEmptyState title={t('empty')} />}
      />
    </Section>
  );
}

function ZonesView({ report, range }: { report: ZoneReport; range: Range }) {
  const t = useTranslations('adminReports.zones');
  const { money } = useAmounts();
  type Row = ZoneReport['zones'][number];
  const columns: DataTableColumn<Row>[] = [
    {
      id: 'zone',
      header: t('zone'),
      cell: (row) => <span className="font-semibold">{row.zoneBn}</span>,
      csv: (row) => row.zoneBn,
    },
    {
      id: 'orders',
      header: t('orders'),
      align: 'end',
      cell: (row) => row.orders,
      csv: (row) => row.orders,
    },
    {
      id: 'sales',
      header: t('sales'),
      align: 'end',
      cell: (row) => money(row.sales),
      csv: (row) => row.sales,
    },
    {
      id: 'dc',
      header: t('deliveryCharges'),
      align: 'end',
      cell: (row) => money(row.deliveryCharges),
      csv: (row) => row.deliveryCharges,
    },
  ];
  return (
    <Section title={t('title')}>
      <DataTable
        caption={t('title')}
        columns={columns}
        rows={report.zones}
        getRowId={(row) => row.zoneBn}
        csvFilename={`zones-${range.from}-${range.to}.csv`}
        empty={<AdminEmptyState title={t('empty')} />}
      />
    </Section>
  );
}

function useReport<T>(id: ReportId, active: boolean, range: Range, load: () => Promise<T>) {
  return useQuery({
    queryKey: adminKeys.report(id, { ...range }),
    queryFn: load,
    enabled: active && Boolean(range.from && range.to),
    placeholderData: keepPreviousData,
  });
}

export function ReportsScreen() {
  const t = useTranslations('adminReports');
  const today = dhakaDay();
  const [report, setReport] = useState<ReportId>('profitLoss');
  const [range, setRange] = useState<Range>({ from: `${today.slice(0, 8)}01`, to: today });
  const query = useMemo(() => ({ params: { query: { ...range } } }), [range]);
  const profitLoss = useReport('profitLoss', report === 'profitLoss', range, async () =>
    unwrap(await adminApi.GET('/api/v1/admin/reports/profit-loss', query)),
  );
  const sales = useReport('sales', report === 'sales', range, async () =>
    unwrap(await adminApi.GET('/api/v1/admin/reports/sales', query)),
  );
  const riders = useReport('riders', report === 'riders', range, async () =>
    unwrap(await adminApi.GET('/api/v1/admin/reports/riders', query)),
  );
  const zones = useReport('zones', report === 'zones', range, async () =>
    unwrap(await adminApi.GET('/api/v1/admin/reports/zones', query)),
  );
  return (
    <>
      <PageHeader title={t('title')} description={t('intro')} />
      <div className="mb-6 flex flex-wrap items-end gap-4">
        <SegmentedControl
          legend={t('pick')}
          name="report"
          value={report}
          options={REPORTS.map((id) => ({ value: id, label: t(`kinds.${id}`) }))}
          onChange={setReport}
          className="w-full lg:w-auto"
        />
        <div className="flex flex-wrap items-end gap-3">
          <RangeFilter
            from={range.from}
            to={range.to}
            onChange={(next) => {
              if (next.from && next.to) setRange(next);
            }}
          />
        </div>
      </div>
      {report === 'profitLoss' ? (
        <QueryState query={profitLoss}>
          {(data) => <ProfitLossView report={data} range={range} />}
        </QueryState>
      ) : null}
      {report === 'sales' ? (
        <QueryState query={sales}>{(data) => <SalesView report={data} range={range} />}</QueryState>
      ) : null}
      {report === 'riders' ? (
        <QueryState query={riders}>
          {(data) => <RidersView report={data} range={range} />}
        </QueryState>
      ) : null}
      {report === 'zones' ? (
        <QueryState query={zones}>{(data) => <ZonesView report={data} range={range} />}</QueryState>
      ) : null}
    </>
  );
}
