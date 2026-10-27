'use client';

import { PencilSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react/ssr';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { AdminEmptyState } from '@/components/admin/admin-empty-state';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { DataTable, type DataTableColumn } from '@/components/admin/data-table';
import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { StatusPill } from '@/components/admin/status-pill';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { EXPENSE_CATEGORIES, oneOf } from '@/lib/admin/accounts/enums';
import type { Expense } from '@/lib/admin/accounts/types';
import { useAmounts } from '@/lib/admin/accounts/use-money';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { toPaisa } from '@/lib/format';

import { ExpenseSheet } from './expense-sheet';
import { FilterSelect, RangeFilter } from './range-filter';

const PAGE_SIZE = 24;

export function ExpensesScreen() {
  const t = useTranslations('adminExpenses');
  const labels = useTranslations('adminAccounts');
  const common = useTranslations('adminCommon');
  const { money, paisa } = useAmounts();
  const [page, setPage] = useState(1);
  const [range, setRange] = useState({ from: '', to: '' });
  const [category, setCategory] = useState('');
  const [editing, setEditing] = useState<Expense | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Expense | null>(null);
  const params = useMemo(() => {
    const code = oneOf(EXPENSE_CATEGORIES, category);
    return {
      page,
      pageSize: PAGE_SIZE,
      ...(range.from ? { from: range.from } : {}),
      ...(range.to ? { to: range.to } : {}),
      ...(code ? { category: code } : {}),
    };
  }, [page, range, category]);
  const expenses = useQuery({
    queryKey: adminKeys.list('expenses', params),
    queryFn: async () =>
      unwrap(await adminApi.GET('/api/v1/admin/expenses', { params: { query: params } })),
    placeholderData: keepPreviousData,
  });
  const remove = useAdminMutation({
    mutationFn: async (id: string) => {
      const result = await adminApi.DELETE('/api/v1/admin/expenses/{id}', {
        params: { path: { id } },
      });
      if (!result.response.ok) unwrap(result);
    },
    successMessage: common('deleted'),
    invalidate: [adminKeys.resource('expenses'), adminKeys.resource('report')],
    onSuccess: () => {
      setDeleting(null);
    },
  });
  const rows = useMemo(() => expenses.data?.data ?? [], [expenses.data]);
  const byCategory = useMemo(() => {
    const totals = new Map<string, number>();
    for (const row of rows) {
      totals.set(row.category.code, (totals.get(row.category.code) ?? 0) + toPaisa(row.amount));
    }
    return [...totals.entries()];
  }, [rows]);
  const columns = useMemo<DataTableColumn<Expense>[]>(
    () => [
      {
        id: 'date',
        header: t('date'),
        cell: (row) => <span className="tabular">{row.date}</span>,
        csv: (row) => row.date,
      },
      {
        id: 'category',
        header: t('category'),
        cell: (row) => (
          <span className="flex flex-wrap items-center gap-2">
            {labels(`expenseCategory.${row.category.code}`)}
            {row.recurringExpenseId ? <StatusPill tone="info">{t('recurring')}</StatusPill> : null}
          </span>
        ),
        csv: (row) => row.category.code,
      },
      {
        id: 'method',
        header: t('method'),
        hideOnMobile: true,
        cell: (row) => (row.method ? labels(`method.${row.method}`) : '—'),
        csv: (row) => row.method,
      },
      {
        id: 'note',
        header: t('note'),
        hideOnMobile: true,
        cell: (row) => row.note ?? '—',
        csv: (row) => row.note,
      },
      {
        id: 'amount',
        header: t('amount'),
        align: 'end',
        cell: (row) => money(row.amount),
        csv: (row) => row.amount,
      },
      {
        id: 'actions',
        header: common('actions'),
        align: 'end',
        cell: (row) => (
          <div className="flex justify-end">
            <IconButton
              label={t('editNamed', { date: row.date })}
              icon={<PencilSimpleIcon aria-hidden weight="duotone" className="size-5" />}
              onClick={() => {
                setEditing(row);
              }}
            />
            <IconButton
              label={
                row.recurringExpenseId
                  ? t('skipNamed', { date: row.date })
                  : t('deleteNamed', { date: row.date })
              }
              icon={<TrashIcon aria-hidden weight="duotone" className="size-5" />}
              onClick={() => {
                setDeleting(row);
              }}
              className="hover:text-danger"
            />
          </div>
        ),
      },
    ],
    [t, labels, common, money],
  );
  const skipping = deleting?.recurringExpenseId != null;
  return (
    <>
      <PageHeader
        title={t('title')}
        description={t('intro')}
        actions={
          <Button
            onClick={() => {
              setEditing('new');
            }}
          >
            <PlusIcon aria-hidden className="size-5" />
            {t('new')}
          </Button>
        }
      />
      {expenses.isError ? (
        <QueryState query={expenses}>{() => null}</QueryState>
      ) : (
        <div className="flex flex-col gap-4">
          {byCategory.length > 0 ? (
            <section aria-label={t('byCategory')} className="flex flex-wrap gap-2">
              {byCategory.map(([code, total]) => (
                <p
                  key={code}
                  className="rounded-sm border border-line bg-surface px-3 py-2 text-sm"
                >
                  <span className="text-ink-muted">
                    {labels.has(`expenseCategory.${code}`)
                      ? labels(`expenseCategory.${code}`)
                      : code}
                  </span>{' '}
                  <span className="font-semibold tabular">{paisa(total)}</span>
                </p>
              ))}
            </section>
          ) : null}
          <DataTable
            caption={t('title')}
            columns={columns}
            rows={rows}
            getRowId={(row) => row.id}
            isLoading={expenses.isPending}
            pagination={{
              page,
              pageSize: PAGE_SIZE,
              total: expenses.data?.meta.total ?? 0,
              onPageChange: setPage,
            }}
            toolbar={
              <>
                <RangeFilter
                  from={range.from}
                  to={range.to}
                  onChange={(next) => {
                    setRange(next);
                    setPage(1);
                  }}
                />
                <FilterSelect
                  label={t('category')}
                  value={category}
                  allLabel={labels('all')}
                  options={EXPENSE_CATEGORIES.map((code) => ({
                    value: code,
                    label: labels(`expenseCategory.${code}`),
                  }))}
                  onChange={(value) => {
                    setCategory(value);
                    setPage(1);
                  }}
                />
              </>
            }
            csvFilename="expenses.csv"
            empty={<AdminEmptyState title={t('empty')} />}
          />
        </div>
      )}
      {editing ? (
        <ExpenseSheet
          expense={editing === 'new' ? null : editing}
          onClose={() => {
            setEditing(null);
          }}
        />
      ) : null}
      <ConfirmDialog
        open={deleting !== null}
        title={skipping ? t('skipTitle') : t('deleteTitle')}
        body={t(skipping ? 'skipBody' : 'deleteBody', { date: deleting?.date ?? '' })}
        confirmLabel={skipping ? t('skip') : common('delete')}
        tone="danger"
        busy={remove.isPending}
        onConfirm={() => {
          if (deleting) remove.mutate(deleting.id);
        }}
        onClose={() => {
          setDeleting(null);
        }}
      />
    </>
  );
}
