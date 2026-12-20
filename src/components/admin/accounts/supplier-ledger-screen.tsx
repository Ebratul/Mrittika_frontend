'use client';

import { HandCoinsIcon, TrashIcon } from '@phosphor-icons/react/ssr';
import { useQuery } from '@tanstack/react-query';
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
import type { LedgerEntry } from '@/lib/admin/accounts/types';
import { useAmounts } from '@/lib/admin/accounts/use-money';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';

import { SupplierPaymentSheet } from './supplier-payment-sheet';

/** The creditor ledger: every purchase and payment with the running balance owed. */
export function SupplierLedgerScreen({ supplierId }: { supplierId: string }) {
  const t = useTranslations('adminPurchases.ledger');
  const common = useTranslations('adminCommon');
  const { money } = useAmounts();
  const [paying, setPaying] = useState(false);
  const [deleting, setDeleting] = useState<LedgerEntry | null>(null);
  const ledger = useQuery({
    queryKey: adminKeys.detail('suppliers', supplierId),
    queryFn: async () =>
      unwrap(
        await adminApi.GET('/api/v1/admin/suppliers/{id}/ledger', {
          params: { path: { id: supplierId } },
        }),
      ),
  });
  const remove = useAdminMutation({
    mutationFn: async (paymentId: string) => {
      const result = await adminApi.DELETE('/api/v1/admin/suppliers/{id}/payments/{paymentId}', {
        params: { path: { id: supplierId, paymentId } },
      });
      if (!result.response.ok) unwrap(result);
    },
    successMessage: common('deleted'),
    invalidate: [adminKeys.resource('suppliers'), adminKeys.resource('report')],
    onSuccess: () => {
      setDeleting(null);
    },
  });
  const columns = useMemo<DataTableColumn<LedgerEntry>[]>(
    () => [
      {
        id: 'date',
        header: t('date'),
        cell: (row) => <span className="tabular">{row.date}</span>,
        csv: (row) => row.date,
      },
      {
        id: 'kind',
        header: t('kind'),
        cell: (row) => (
          <StatusPill tone={row.kind === 'purchase' ? 'warning' : 'success'}>
            {t(row.kind)}
          </StatusPill>
        ),
        csv: (row) => row.kind,
      },
      {
        id: 'description',
        header: t('description'),
        cell: (row) => row.description,
        csv: (row) => row.description,
      },
      {
        id: 'amount',
        header: t('amount'),
        align: 'end',
        cell: (row) => money(row.amount),
        csv: (row) => row.amount,
      },
      {
        id: 'balance',
        header: t('balance'),
        align: 'end',
        cell: (row) => <span className="font-semibold">{money(row.balance)}</span>,
        csv: (row) => row.balance,
      },
      {
        id: 'actions',
        header: common('actions'),
        align: 'end',
        cell: (row) =>
          row.kind === 'payment' ? (
            <IconButton
              label={t('deletePayment', { date: row.date })}
              icon={<TrashIcon aria-hidden weight="duotone" className="size-5" />}
              onClick={() => {
                setDeleting(row);
              }}
              className="hover:text-danger"
            />
          ) : null,
      },
    ],
    [t, common, money],
  );
  return (
    <QueryState query={ledger}>
      {(data) => (
        <>
          <PageHeader
            title={t('title', { name: data.supplier.name })}
            description={t('due', { amount: money(data.supplier.due) })}
            actions={
              <Button
                onClick={() => {
                  setPaying(true);
                }}
              >
                <HandCoinsIcon aria-hidden weight="duotone" className="size-5" />
                {t('pay')}
              </Button>
            }
          />
          <DataTable
            caption={t('title', { name: data.supplier.name })}
            columns={columns}
            rows={data.entries}
            getRowId={(row) => `${row.kind}-${row.id}`}
            csvFilename={`ledger-${data.supplier.name}.csv`}
            empty={<AdminEmptyState title={t('empty')} />}
          />
          {paying ? (
            <SupplierPaymentSheet
              supplier={data.supplier}
              onClose={() => {
                setPaying(false);
              }}
            />
          ) : null}
          <ConfirmDialog
            open={deleting !== null}
            title={t('deleteTitle')}
            body={t('deleteBody', { amount: deleting ? money(deleting.amount) : '' })}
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
      )}
    </QueryState>
  );
}
