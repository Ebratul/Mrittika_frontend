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
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { oneOf, PURCHASE_CATEGORIES } from '@/lib/admin/accounts/enums';
import { useSuppliers } from '@/lib/admin/accounts/queries';
import type { Purchase } from '@/lib/admin/accounts/types';
import { useAmounts } from '@/lib/admin/accounts/use-money';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { toPaisa } from '@/lib/format';

import { PurchaseSheet } from './purchase-sheet';
import { FilterSelect, RangeFilter } from './range-filter';

const PAGE_SIZE = 24;

export function PurchasesScreen() {
  const t = useTranslations('adminPurchases');
  const labels = useTranslations('adminAccounts');
  const common = useTranslations('adminCommon');
  const { money, quantity } = useAmounts();
  const suppliers = useSuppliers();
  const [page, setPage] = useState(1);
  const [range, setRange] = useState({ from: '', to: '' });
  const [category, setCategory] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [editing, setEditing] = useState<Purchase | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Purchase | null>(null);

  const params = useMemo(() => {
    const code = oneOf(PURCHASE_CATEGORIES, category);
    return {
      page,
      pageSize: PAGE_SIZE,
      ...(range.from ? { from: range.from } : {}),
      ...(range.to ? { to: range.to } : {}),
      ...(code ? { category: code } : {}),
      ...(supplierId ? { supplierId } : {}),
    };
  }, [page, range, category, supplierId]);
  const purchases = useQuery({
    queryKey: adminKeys.list('purchases', params),
    queryFn: async () =>
      unwrap(await adminApi.GET('/api/v1/admin/purchases', { params: { query: params } })),
    placeholderData: keepPreviousData,
  });
  const remove = useAdminMutation({
    mutationFn: async (id: string) => {
      const result = await adminApi.DELETE('/api/v1/admin/purchases/{id}', {
        params: { path: { id } },
      });
      if (!result.response.ok) unwrap(result);
    },
    successMessage: common('deleted'),
    invalidate: [
      adminKeys.resource('purchases'),
      adminKeys.resource('suppliers'),
      adminKeys.resource('stock'),
      adminKeys.resource('report'),
    ],
    onSuccess: () => {
      setDeleting(null);
    },
  });

  const columns = useMemo<DataTableColumn<Purchase>[]>(
    () => [
      {
        id: 'date',
        header: t('date'),
        cell: (row) => <span className="tabular">{row.date}</span>,
        csv: (row) => row.date,
      },
      {
        id: 'supplier',
        header: t('supplier'),
        cell: (row) => row.supplier?.name ?? t('noSupplier'),
        csv: (row) => row.supplier?.name ?? '',
      },
      {
        id: 'category',
        header: t('category'),
        cell: (row) => labels(`purchaseCategory.${row.category}`),
        csv: (row) => row.category,
      },
      {
        id: 'lines',
        header: t('lines'),
        hideOnMobile: true,
        cell: (row) => (
          <ul className="text-sm">
            {row.lines.map((line) => (
              <li key={line.id}>
                {line.itemNameBn ?? line.description ?? '—'} × {quantity(line.quantity)}
              </li>
            ))}
          </ul>
        ),
        csv: (row) =>
          row.lines
            .map((line) => `${line.itemNameBn ?? line.description ?? ''} x ${line.quantity}`)
            .join('; '),
      },
      {
        id: 'total',
        header: t('total'),
        align: 'end',
        cell: (row) => money(row.total),
        csv: (row) => row.total,
      },
      {
        id: 'paid',
        header: t('paid'),
        align: 'end',
        hideOnMobile: true,
        cell: (row) => money(row.paidAmount),
        csv: (row) => row.paidAmount,
      },
      {
        id: 'due',
        header: t('due'),
        align: 'end',
        cell: (row) => (
          <span className={toPaisa(row.due) > 0 ? 'font-semibold text-danger' : undefined}>
            {money(row.due)}
          </span>
        ),
        csv: (row) => row.due,
      },
      {
        id: 'actions',
        header: common('actions'),
        align: 'end',
        cell: (row) =>
          row.editable ? (
            <div className="flex justify-end">
              <IconButton
                label={t('editNamed', { date: row.date })}
                icon={<PencilSimpleIcon aria-hidden weight="duotone" className="size-5" />}
                onClick={() => {
                  setEditing(row);
                }}
              />
              <IconButton
                label={t('deleteNamed', { date: row.date })}
                icon={<TrashIcon aria-hidden weight="duotone" className="size-5" />}
                onClick={() => {
                  setDeleting(row);
                }}
                className="hover:text-danger"
              />
            </div>
          ) : (
            <span className="text-sm text-ink-muted">{t('locked')}</span>
          ),
      },
    ],
    [t, labels, common, money, quantity],
  );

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
      {purchases.isError ? (
        <QueryState query={purchases}>{() => null}</QueryState>
      ) : (
        <DataTable
          caption={t('title')}
          columns={columns}
          rows={purchases.data?.data ?? []}
          getRowId={(row) => row.id}
          isLoading={purchases.isPending}
          pagination={{
            page,
            pageSize: PAGE_SIZE,
            total: purchases.data?.meta.total ?? 0,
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
                options={PURCHASE_CATEGORIES.map((code) => ({
                  value: code,
                  label: labels(`purchaseCategory.${code}`),
                }))}
                onChange={(value) => {
                  setCategory(value);
                  setPage(1);
                }}
              />
              <FilterSelect
                label={t('supplier')}
                value={supplierId}
                allLabel={labels('all')}
                options={(suppliers.data ?? []).map((supplier) => ({
                  value: supplier.id,
                  label: supplier.name,
                }))}
                onChange={(value) => {
                  setSupplierId(value);
                  setPage(1);
                }}
              />
            </>
          }
          csvFilename="purchases.csv"
          empty={<AdminEmptyState title={t('empty')} />}
        />
      )}
      {editing ? (
        <PurchaseSheet
          purchase={editing === 'new' ? null : editing}
          onClose={() => {
            setEditing(null);
          }}
        />
      ) : null}
      <ConfirmDialog
        open={deleting !== null}
        title={t('deleteTitle')}
        body={t('deleteBody', { date: deleting?.date ?? '' })}
        confirmLabel={common('delete')}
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
