'use client';

import { NotePencilIcon, WarningIcon } from '@phosphor-icons/react/ssr';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { DayTabs } from '@/components/admin/accounts/day-tabs';
import { ExportButtons } from '@/components/admin/accounts/export-buttons';
import { AdminEmptyState } from '@/components/admin/admin-empty-state';
import { Can } from '@/components/admin/can';
import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { StatusPill } from '@/components/admin/status-pill';
import { IconButton } from '@/components/ui/icon-button';
import { MOVEMENT_TYPES } from '@/lib/admin/accounts/enums';
import type { ManualMovementType, StockRow, StockStatement } from '@/lib/admin/accounts/types';
import { useAmounts } from '@/lib/admin/accounts/use-money';
import { useUrlParam } from '@/lib/admin/accounts/use-url-param';
import { dhakaDay } from '@/lib/admin/dates';
import { adminKeys } from '@/lib/admin/query-keys';
import { useStaffSession } from '@/lib/admin/staff-session';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { cn } from '@/lib/cn';
import { toPaisa } from '@/lib/format';

import { MovementSheet } from './movement-sheet';

const KITCHEN_TYPES: readonly ManualMovementType[] = ['CONSUMPTION', 'WASTE'];
const head = 'border-b border-line-strong px-2 py-2 font-semibold whitespace-nowrap';
const cell = 'border-b border-line px-2 py-1.5 text-right whitespace-nowrap tabular';

function LowStock() {
  const t = useTranslations('adminInventory');
  const { quantity, locale } = useAmounts();
  const labels = useTranslations('adminAccounts');
  const low = useQuery({
    queryKey: adminKeys.list('stock', { lowStock: true }),
    queryFn: async () => unwrap(await adminApi.GET('/api/v1/admin/inventory/low-stock')),
  });
  if (!low.data || low.data.length === 0) return null;
  return (
    <section
      aria-labelledby="low-stock"
      className="mb-4 rounded-md border border-turmeric-300 bg-turmeric-50 p-4"
    >
      <h2 id="low-stock" className="flex items-center gap-2 font-semibold text-turmeric-900">
        <WarningIcon aria-hidden weight="duotone" className="size-5" />
        {t('lowStockTitle', { count: low.data.length })}
      </h2>
      <ul className="mt-2 flex flex-wrap gap-2 text-sm">
        {low.data.map((row) => (
          <li key={row.itemId} className="rounded-sm bg-surface px-2 py-1">
            {locale === 'en' && row.nameEn ? row.nameEn : row.nameBn}:{' '}
            <span className="font-semibold tabular">
              {quantity(row.closing)} {labels(`unit.${row.unit}`)}
            </span>{' '}
            <span className="text-ink-muted">
              ({t('reorderAt', { level: quantity(row.reorderLevel ?? '0') })})
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function StatementGrid({
  statement,
  onRecord,
}: {
  statement: StockStatement;
  onRecord: ((row: StockRow) => void) | null;
}) {
  const t = useTranslations('adminInventory');
  const labels = useTranslations('adminAccounts');
  const { money, quantity, locale } = useAmounts();
  const qty = (value: string) => (/^-?0*(\.0*)?$/.test(value) ? '—' : quantity(value));
  return (
    <div className="max-h-[70vh] overflow-auto rounded-md border border-line bg-surface">
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">{t('gridCaption', { date: statement.date })}</caption>
        <thead className="sticky top-0 z-10 bg-rice-100">
          <tr>
            <th scope="col" className={cn(head, 'sticky left-0 bg-rice-100 text-left')}>
              {t('columns.item')}
            </th>
            <th scope="col" className={cn(head, 'text-right')}>
              {t('columns.unitCost')}
            </th>
            <th scope="col" className={cn(head, 'text-right')}>
              {t('columns.opening')}
            </th>
            <th scope="col" className={cn(head, 'text-right')}>
              {t('columns.purchase')}
            </th>
            <th scope="col" className={cn(head, 'text-right')}>
              {t('columns.total')}
            </th>
            <th scope="col" className={cn(head, 'text-right')}>
              {t('columns.consumption')}
            </th>
            <th scope="col" className={cn(head, 'text-right')}>
              {t('columns.waste')}
            </th>
            <th scope="col" className={cn(head, 'text-right')}>
              {t('columns.adjustment')}
            </th>
            <th scope="col" className={cn(head, 'text-right')}>
              {t('columns.closing')}
            </th>
            <th scope="col" className={cn(head, 'text-right')}>
              {t('columns.closingValue')}
            </th>
            {onRecord ? (
              <th scope="col" className={cn(head, 'text-right')}>
                <span className="sr-only">{t('columns.record')}</span>
              </th>
            ) : null}
          </tr>
        </thead>
        <tbody>
          {statement.rows.map((row) => {
            const name = locale === 'en' && row.nameEn ? row.nameEn : row.nameBn;
            return (
              <tr key={row.itemId} className={row.lowStock ? 'bg-turmeric-50' : 'hover:bg-rice-50'}>
                <th
                  scope="row"
                  className={cn(
                    'sticky left-0 border-b border-line px-2 py-1.5 text-left font-semibold',
                    row.lowStock ? 'bg-turmeric-50' : 'bg-surface',
                  )}
                >
                  <span className="flex flex-wrap items-center gap-2">
                    {name}
                    <span className="text-xs font-normal text-ink-muted">
                      {labels(`unit.${row.unit}`)}
                    </span>
                    {row.lowStock ? <StatusPill tone="warning">{t('low')}</StatusPill> : null}
                  </span>
                </th>
                <td className={cell}>{money(row.unitCost)}</td>
                <td className={cell}>{qty(row.opening)}</td>
                <td className={cell}>{qty(row.purchase)}</td>
                <td className={cell}>{qty(row.total)}</td>
                <td className={cell}>{qty(row.consumption)}</td>
                <td className={cell}>{qty(row.waste)}</td>
                <td className={cell}>{qty(row.adjustment)}</td>
                <td className={cn(cell, 'font-semibold')}>{quantity(row.closing)}</td>
                <td className={cn(cell, 'font-semibold')}>
                  {toPaisa(row.closingValue) === 0 ? '—' : money(row.closingValue)}
                </td>
                {onRecord ? (
                  <td className="border-b border-line px-1 text-right">
                    <IconButton
                      label={t('recordNamed', { name })}
                      icon={<NotePencilIcon aria-hidden weight="duotone" className="size-5" />}
                      onClick={() => {
                        onRecord(row);
                      }}
                    />
                  </td>
                ) : null}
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
              {t('totalValue')}
            </th>
            <td className={cn(cell, 'border-t-2 border-line-strong')} />
            <td className={cn(cell, 'border-t-2 border-line-strong')}>
              {money(statement.totals.openingValue)}
            </td>
            <td className={cn(cell, 'border-t-2 border-line-strong')}>
              {money(statement.totals.purchaseValue)}
            </td>
            <td className={cn(cell, 'border-t-2 border-line-strong')} />
            <td className={cn(cell, 'border-t-2 border-line-strong')}>
              {money(statement.totals.consumptionValue)}
            </td>
            <td className={cn(cell, 'border-t-2 border-line-strong')} colSpan={3} />
            <td className={cn(cell, 'border-t-2 border-line-strong')}>
              {money(statement.totals.closingValue)}
            </td>
            {onRecord ? <td className="border-t-2 border-line-strong" /> : null}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

export function StockStatementScreen({ initialDate }: { initialDate: string | null }) {
  const t = useTranslations('adminInventory');
  const { can } = useStaffSession();
  const [date, setDate] = useUrlParam('date', initialDate ?? dhakaDay());
  const [recording, setRecording] = useState<StockRow | null>(null);
  const statement = useQuery({
    queryKey: adminKeys.list('stock', { date }),
    queryFn: async () =>
      unwrap(
        await adminApi.GET('/api/v1/admin/inventory/statement', { params: { query: { date } } }),
      ),
    placeholderData: keepPreviousData,
  });
  const fullAccess = can('inventory:write');
  const types = fullAccess ? MOVEMENT_TYPES : KITCHEN_TYPES;
  const mayRecord = can('stock:consume') && (fullAccess || date === dhakaDay());
  return (
    <>
      <PageHeader
        title={t('statementTitle')}
        description={t('statementIntro')}
        actions={
          <Can permission="reports:read">
            <ExportButtons
              formats={['xlsx', 'pdf']}
              baseName={`stock-${date}`}
              request={(format) =>
                adminApi.GET('/api/v1/admin/reports/stock', {
                  params: { query: { date, format } },
                  parseAs: 'blob',
                })
              }
            />
          </Can>
        }
      />
      <LowStock />
      <div className="mb-4">
        <DayTabs day={date} onChange={setDate} />
      </div>
      <QueryState query={statement}>
        {(data) =>
          data.rows.length === 0 ? (
            <AdminEmptyState title={t('emptyStatement')} />
          ) : (
            <StatementGrid statement={data} onRecord={mayRecord ? setRecording : null} />
          )
        }
      </QueryState>
      {recording ? (
        <MovementSheet
          row={recording}
          date={date}
          types={types}
          onClose={() => {
            setRecording(null);
          }}
        />
      ) : null}
    </>
  );
}
