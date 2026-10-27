'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { AdminEmptyState } from '@/components/admin/admin-empty-state';
import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { StatusPill, type StatusTone } from '@/components/admin/status-pill';
import type { CashBook, CashBookOut, CashBookRow } from '@/lib/admin/accounts/types';
import { useAmounts } from '@/lib/admin/accounts/use-money';
import { useUrlParam } from '@/lib/admin/accounts/use-url-param';
import { dhakaDay } from '@/lib/admin/dates';
import { adminKeys } from '@/lib/admin/query-keys';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { toPaisa } from '@/lib/format';

import { DayTabs } from './day-tabs';
import { ExportButtons } from './export-buttons';

const MONEY_COLUMNS = ['cash', 'bkash', 'bank', 'nagad', 'advance', 'deliveryCharge'] as const;
const OUT_GROUPS = [
  'rider',
  'bazar',
  'creditor',
  'bkash',
] as const satisfies readonly (keyof CashBookOut)[];

const PAYMENT_TONE: Record<CashBookRow['paymentStatus'], StatusTone> = {
  PAID: 'success',
  PARTIAL: 'warning',
  UNPAID: 'danger',
  REFUNDED: 'neutral',
};

const cellClasses = 'border-b border-line px-2 py-1.5 align-top';
const headClasses =
  'border-b border-line-strong px-2 py-2 text-left font-semibold whitespace-nowrap';

function OrdersSheet({ book }: { book: CashBook }) {
  const t = useTranslations('adminCashBook');
  const status = useTranslations('adminCommon.orderStatus');
  const { money } = useAmounts();
  return (
    <div className="max-h-[70vh] overflow-auto rounded-md border border-line bg-surface">
      <table className="w-full min-w-[72rem] border-collapse text-sm">
        <caption className="sr-only">{t('ordersCaption', { date: book.date })}</caption>
        <thead className="sticky top-0 z-10 bg-rice-100">
          <tr>
            <th scope="col" className={headClasses}>
              {t('columns.rider')}
            </th>
            <th scope="col" className={headClasses}>
              {t('columns.status')}
            </th>
            <th scope="col" className={headClasses}>
              {t('columns.area')}
            </th>
            <th scope="col" className={headClasses}>
              {t('columns.phone')}
            </th>
            <th scope="col" className={headClasses}>
              {t('columns.orderNo')}
            </th>
            <th scope="col" className={headClasses}>
              {t('columns.foodDetails')}
            </th>
            <th scope="col" className={`${headClasses} text-right`}>
              {t('columns.persons')}
            </th>
            {MONEY_COLUMNS.map((column) => (
              <th key={column} scope="col" className={`${headClasses} text-right`}>
                {t(`columns.${column}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {book.rows.map((row) => (
            <tr key={row.orderNo} className="hover:bg-rice-50">
              <td className={cellClasses}>{row.riderName ?? '—'}</td>
              <td className={cellClasses}>
                <div className="flex flex-col items-start gap-1">
                  <span>{status(row.status)}</span>
                  <StatusPill tone={PAYMENT_TONE[row.paymentStatus]}>
                    {t(`payment.${row.paymentStatus}`)}
                  </StatusPill>
                </div>
              </td>
              <td className={cellClasses}>{row.area ?? '—'}</td>
              <td className={`${cellClasses} whitespace-nowrap tabular`}>{row.phone}</td>
              <th
                scope="row"
                className={`${cellClasses} text-left font-semibold whitespace-nowrap`}
              >
                {row.orderNo}
              </th>
              <td className={`${cellClasses} min-w-56`}>{row.foodDetails}</td>
              <td className={`${cellClasses} text-right tabular`}>{row.persons}</td>
              {MONEY_COLUMNS.map((column) => (
                <td key={column} className={`${cellClasses} text-right whitespace-nowrap tabular`}>
                  {toPaisa(row[column]) === 0 ? '—' : money(row[column])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot className="sticky bottom-0 bg-rice-100 font-semibold">
          <tr>
            <th
              scope="row"
              colSpan={6}
              className="border-t-2 border-line-strong px-2 py-2 text-left"
            >
              {t('total')}
            </th>
            <td className="border-t-2 border-line-strong px-2 py-2 text-right tabular">
              {book.totals.persons}
            </td>
            {MONEY_COLUMNS.map((column) => (
              <td
                key={column}
                className="border-t-2 border-line-strong px-2 py-2 text-right whitespace-nowrap tabular"
              >
                {money(book.totals[column])}
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function MoneyOut({ out }: { out: CashBookOut }) {
  const t = useTranslations('adminCashBook');
  const { money, paisa } = useAmounts();
  const totalOut = OUT_GROUPS.reduce((sum, group) => sum + toPaisa(out[group].total), 0);
  return (
    <section
      aria-labelledby="cash-book-out"
      className="flex flex-col gap-4 rounded-md border border-line bg-surface p-4"
    >
      <h2 id="cash-book-out" className="text-lg font-semibold">
        {t('outTitle')}
      </h2>
      {OUT_GROUPS.map((group) => (
        <table key={group} className="w-full border-collapse text-sm">
          <caption className="mb-1 text-left font-semibold">{t(`out.${group}`)}</caption>
          <tbody>
            {out[group].lines.length === 0 ? (
              <tr>
                <td colSpan={2} className="py-1 text-ink-muted">
                  {t('noLines')}
                </td>
              </tr>
            ) : (
              out[group].lines.map((line, index) => (
                <tr key={`${line.label}-${String(index)}`} className="border-b border-line">
                  <th scope="row" className="py-1 pr-2 text-left font-normal">
                    {line.label}
                  </th>
                  <td className="py-1 text-right whitespace-nowrap tabular">
                    {money(line.amount)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" className="pt-1 text-left font-semibold">
                {t('subtotal')}
              </th>
              <td className="pt-1 text-right font-semibold whitespace-nowrap tabular">
                {money(out[group].total)}
              </td>
            </tr>
          </tfoot>
        </table>
      ))}
      <p className="flex justify-between border-t-2 border-line-strong pt-2 font-semibold">
        <span>{t('outTotal')}</span>
        <span className="tabular">{paisa(totalOut)}</span>
      </p>
    </section>
  );
}

export function CashBookScreen({ initialDate }: { initialDate: string | null }) {
  const t = useTranslations('adminCashBook');
  const { money } = useAmounts();
  const [date, setDate] = useUrlParam('date', initialDate ?? dhakaDay());
  const book = useQuery({
    queryKey: adminKeys.report('cash-book', { date }),
    queryFn: async () =>
      unwrap(
        await adminApi.GET('/api/v1/admin/reports/cash-book', { params: { query: { date } } }),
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
            baseName={`cash-book-${date}`}
            request={(format) =>
              adminApi.GET('/api/v1/admin/reports/cash-book', {
                params: { query: { date, format } },
                parseAs: 'blob',
              })
            }
          />
        }
      />
      <div className="mb-4">
        <DayTabs day={date} onChange={setDate} />
      </div>
      <QueryState query={book}>
        {(data) => (
          <div className="flex flex-col gap-4">
            <p className="text-ink-muted" aria-live="polite">
              {t('received', { amount: money(data.totals.received), count: data.rows.length })}
            </p>
            <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
              {data.rows.length === 0 ? (
                <AdminEmptyState title={t('empty')} body={t('emptyBody')} />
              ) : (
                <OrdersSheet book={data} />
              )}
              <MoneyOut out={data.out} />
            </div>
          </div>
        )}
      </QueryState>
    </>
  );
}
