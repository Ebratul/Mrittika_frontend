'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { ChartCard } from '@/components/admin/dashboard/chart-card';
import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { EXPENSE_CATEGORIES, PURCHASE_CATEGORIES } from '@/lib/admin/accounts/enums';
import type { DailyAccounts, DailyAccountsDay } from '@/lib/admin/accounts/types';
import { useAmounts } from '@/lib/admin/accounts/use-money';
import { useUrlParam } from '@/lib/admin/accounts/use-url-param';
import { dhakaDay } from '@/lib/admin/dates';
import { adminKeys } from '@/lib/admin/query-keys';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { cn } from '@/lib/cn';
import { toPaisa } from '@/lib/format';

import { ExportButtons } from './export-buttons';
import { MonthSwitcher } from './month-switcher';
import { NetChart } from './net-chart';

type Totals = DailyAccounts['totals'];

const head = 'border-b border-line-strong px-2 py-2 font-semibold whitespace-nowrap';
const cell = 'border-b border-line px-2 py-1.5 text-right whitespace-nowrap tabular';

/** Good days green, bad days red: against the daily target when one is set, otherwise by the sign of net. */
function dayTone(day: DailyAccountsDay): 'good' | 'bad' | 'none' {
  if (day.metTarget !== null) return day.metTarget ? 'good' : 'bad';
  if (toPaisa(day.sale) === 0 && toPaisa(day.net) === 0) return 'none';
  return toPaisa(day.net) >= 0 ? 'good' : 'bad';
}

function AccountsGrid({ report }: { report: DailyAccounts }) {
  const t = useTranslations('adminAccounts');
  const { money, locale } = useAmounts();
  const amount = (value: string) => (toPaisa(value) === 0 ? '—' : money(value));
  const figures = (row: DailyAccountsDay | Totals) => [
    amount(row.sale),
    String(row.persons),
    ...PURCHASE_CATEGORIES.map((code) => amount(row.purchases[code] ?? '0')),
    amount(row.purchaseTotal),
    ...EXPENSE_CATEGORIES.map((code) => amount(row.expenses[code] ?? '0')),
    amount(row.expenseTotal),
    amount(row.riderPayouts),
    amount(row.deliveryCharge),
  ];
  return (
    <div className="max-h-[70vh] overflow-auto rounded-md border border-line bg-surface">
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">{t('gridCaption', { month: report.month })}</caption>
        <thead className="sticky top-0 z-10 bg-rice-100">
          <tr>
            <td className="sticky left-0 bg-rice-100" />
            <th scope="colgroup" colSpan={2} className={cn(head, 'text-center')}>
              {t('groups.sale')}
            </th>
            <th
              scope="colgroup"
              colSpan={PURCHASE_CATEGORIES.length + 1}
              className={cn(head, 'text-center')}
            >
              {t('groups.purchase')}
            </th>
            <th
              scope="colgroup"
              colSpan={EXPENSE_CATEGORIES.length + 1}
              className={cn(head, 'text-center')}
            >
              {t('groups.expense')}
            </th>
            <th scope="colgroup" colSpan={3} className={cn(head, 'text-center')}>
              {t('groups.result')}
            </th>
          </tr>
          <tr>
            <th scope="col" className={cn(head, 'sticky left-0 bg-rice-100 text-left')}>
              {t('columns.date')}
            </th>
            <th scope="col" className={cn(head, 'text-right')}>
              {t('columns.sale')}
            </th>
            <th scope="col" className={cn(head, 'text-right')}>
              {t('columns.persons')}
            </th>
            {PURCHASE_CATEGORIES.map((code) => (
              <th key={code} scope="col" className={cn(head, 'text-right')}>
                {t(`purchaseCategory.${code}`)}
              </th>
            ))}
            <th scope="col" className={cn(head, 'text-right')}>
              {t('columns.purchaseTotal')}
            </th>
            {EXPENSE_CATEGORIES.map((code) => (
              <th key={code} scope="col" className={cn(head, 'text-right')}>
                {t(`expenseCategory.${code}`)}
              </th>
            ))}
            <th scope="col" className={cn(head, 'text-right')}>
              {t('columns.expenseTotal')}
            </th>
            <th scope="col" className={cn(head, 'text-right')}>
              {t('columns.riderPayouts')}
            </th>
            <th scope="col" className={cn(head, 'text-right')}>
              {t('columns.deliveryCharge')}
            </th>
            <th scope="col" className={cn(head, 'text-right')}>
              {t('columns.net')}
            </th>
          </tr>
        </thead>
        <tbody>
          {report.days.map((day) => {
            const tone = dayTone(day);
            return (
              <tr
                key={day.date}
                className={cn(tone === 'good' && 'bg-leaf-50', tone === 'bad' && 'bg-red-50')}
              >
                <th
                  scope="row"
                  className={cn(
                    'sticky left-0 border-b border-line px-2 py-1.5 text-left font-semibold whitespace-nowrap tabular',
                    tone === 'good' ? 'bg-leaf-50' : tone === 'bad' ? 'bg-red-50' : 'bg-surface',
                  )}
                >
                  {new Intl.DateTimeFormat(locale === 'bn' ? 'bn-BD' : 'en-GB', {
                    day: 'numeric',
                    month: 'short',
                    weekday: 'short',
                    timeZone: 'UTC',
                  }).format(new Date(`${day.date}T00:00:00Z`))}
                </th>
                {figures(day).map((value, index) => (
                  <td key={index} className={cell}>
                    {value}
                  </td>
                ))}
                <td
                  className={cn(
                    cell,
                    'font-semibold',
                    tone === 'good' && 'text-leaf-800',
                    tone === 'bad' && 'text-red-700',
                  )}
                >
                  {money(day.net)}
                  {tone === 'none' ? null : (
                    <span className="sr-only"> {tone === 'good' ? t('goodDay') : t('badDay')}</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
        <tfoot className="sticky bottom-0 bg-rice-100 font-semibold">
          <tr>
            <th
              scope="row"
              className="sticky left-0 border-t-2 border-line-strong bg-rice-100 px-2 py-2 text-left"
            >
              {t('total')}
            </th>
            {figures(report.totals).map((value, index) => (
              <td key={index} className={cn(cell, 'border-t-2 border-line-strong')}>
                {value}
              </td>
            ))}
            <td
              className={cn(
                cell,
                'border-t-2 border-line-strong',
                toPaisa(report.totals.net) < 0 ? 'text-red-700' : 'text-leaf-800',
              )}
            >
              {money(report.totals.net)}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

export function DailyAccountsScreen({ initialMonth }: { initialMonth: string | null }) {
  const t = useTranslations('adminAccounts');
  const { money } = useAmounts();
  const [month, setMonth] = useUrlParam('month', initialMonth ?? dhakaDay().slice(0, 7));
  const report = useQuery({
    queryKey: adminKeys.report('daily-accounts', { month }),
    queryFn: async () =>
      unwrap(
        await adminApi.GET('/api/v1/admin/reports/daily-accounts', {
          params: { query: { month } },
        }),
      ),
    placeholderData: keepPreviousData,
  });
  return (
    <>
      <PageHeader
        title={t('title')}
        description={t('intro')}
        actions={
          <ExportButtons
            formats={['xlsx', 'pdf']}
            baseName={`daily-accounts-${month}`}
            request={(format) =>
              adminApi.GET('/api/v1/admin/reports/daily-accounts', {
                params: { query: { month, format } },
                parseAs: 'blob',
              })
            }
          />
        }
      />
      <div className="mb-4">
        <MonthSwitcher month={month} onChange={setMonth} />
      </div>
      <QueryState query={report}>
        {(data) => (
          <div className="flex flex-col gap-4">
            <p className="text-ink-muted">
              {data.target === null ? t('noTarget') : t('target', { amount: money(data.target) })}{' '}
              {t('legend')}
            </p>
            <AccountsGrid report={data} />
            <ChartCard title={t('chartTitle')} description={t('chartDescription')}>
              <NetChart
                days={data.days}
                label={t('chartTitle')}
                saleLabel={t('columns.sale')}
                netLabel={t('columns.net')}
              />
            </ChartCard>
          </div>
        )}
      </QueryState>
    </>
  );
}
