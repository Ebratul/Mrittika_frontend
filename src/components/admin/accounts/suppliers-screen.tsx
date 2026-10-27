'use client';

import { HandCoinsIcon, PencilSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { AdminEmptyState } from '@/components/admin/admin-empty-state';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { DataTable, type DataTableColumn } from '@/components/admin/data-table';
import { FormSheet } from '@/components/admin/form-sheet';
import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { StatusPill } from '@/components/admin/status-pill';
import { ToggleField } from '@/components/admin/toggle-field';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Link } from '@/i18n/navigation';
import { useSuppliers } from '@/lib/admin/accounts/queries';
import type { Supplier, SupplierWrite } from '@/lib/admin/accounts/types';
import { useFieldMessage } from '@/lib/admin/accounts/use-field-message';
import { useAmounts } from '@/lib/admin/accounts/use-money';
import { blankToNull, isClean, optionalText, requiredText } from '@/lib/admin/form-checks';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { toPaisa } from '@/lib/format';

import { SupplierPaymentSheet } from './supplier-payment-sheet';

const PHONE = /^01[3-9]\d{8}$/;

function SupplierSheet({ supplier, onClose }: { supplier: Supplier | null; onClose: () => void }) {
  const t = useTranslations('adminPurchases.suppliers');
  const common = useTranslations('adminCommon');
  const message = useFieldMessage();
  const [name, setName] = useState(supplier?.name ?? '');
  const [phone, setPhone] = useState(supplier?.phone ?? '');
  const [notes, setNotes] = useState(supplier?.notes ?? '');
  const [isActive, setIsActive] = useState(supplier?.isActive ?? true);
  const [shown, setShown] = useState(false);
  const errors = {
    name: requiredText(name, 120),
    phone: phone.trim() === '' || PHONE.test(phone.trim()) ? undefined : 'invalidPhone',
    notes: optionalText(notes, 500),
  };
  const show = (error: string | undefined) => (shown ? message(error) : undefined);
  const save = useAdminMutation({
    mutationFn: async (body: SupplierWrite) =>
      supplier
        ? unwrap(
            await adminApi.PATCH('/api/v1/admin/suppliers/{id}', {
              params: { path: { id: supplier.id } },
              body,
            }),
          )
        : unwrap(await adminApi.POST('/api/v1/admin/suppliers', { body })),
    successMessage: common('saved'),
    invalidate: [adminKeys.resource('suppliers')],
    onSuccess: onClose,
  });
  return (
    <FormSheet
      open
      onClose={onClose}
      title={supplier ? t('edit') : t('new')}
      submitLabel={common('save')}
      busy={save.isPending}
      onSubmit={() => {
        setShown(true);
        if (!isClean(errors)) return;
        save.mutate({
          name: name.trim(),
          phone: blankToNull(phone),
          notes: blankToNull(notes),
          isActive,
        });
      }}
    >
      <Input
        label={t('name')}
        required
        value={name}
        error={show(errors.name)}
        onChange={(event) => {
          setName(event.target.value);
        }}
      />
      <Input
        label={t('phone')}
        inputMode="tel"
        value={phone}
        error={show(errors.phone)}
        onChange={(event) => {
          setPhone(event.target.value);
        }}
      />
      <Textarea
        label={t('notes')}
        value={notes}
        error={show(errors.notes)}
        onChange={(event) => {
          setNotes(event.target.value);
        }}
      />
      <ToggleField label={t('active')} checked={isActive} onChange={setIsActive} />
    </FormSheet>
  );
}

export function SuppliersScreen() {
  const t = useTranslations('adminPurchases.suppliers');
  const common = useTranslations('adminCommon');
  const { money } = useAmounts();
  const suppliers = useSuppliers();
  const [editing, setEditing] = useState<Supplier | 'new' | null>(null);
  const [paying, setPaying] = useState<Supplier | null>(null);
  const [deleting, setDeleting] = useState<Supplier | null>(null);
  const remove = useAdminMutation({
    mutationFn: async (id: string) => {
      const result = await adminApi.DELETE('/api/v1/admin/suppliers/{id}', {
        params: { path: { id } },
      });
      if (!result.response.ok) unwrap(result);
    },
    successMessage: common('deleted'),
    invalidate: [adminKeys.resource('suppliers')],
    onSuccess: () => {
      setDeleting(null);
    },
  });
  const totalDue = (suppliers.data ?? []).reduce((sum, row) => sum + toPaisa(row.due), 0);
  const { paisa } = useAmounts();
  const columns = useMemo<DataTableColumn<Supplier>[]>(
    () => [
      {
        id: 'name',
        header: t('name'),
        cell: (row) => (
          <Link
            href={`/admin/suppliers/${row.id}`}
            className="font-semibold text-primary underline-offset-2 hover:underline"
          >
            {row.name}
          </Link>
        ),
        csv: (row) => row.name,
      },
      {
        id: 'phone',
        header: t('phone'),
        hideOnMobile: true,
        cell: (row) => <span className="tabular">{row.phone ?? '—'}</span>,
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
        id: 'status',
        header: t('status'),
        hideOnMobile: true,
        cell: (row) => (
          <StatusPill tone={row.isActive ? 'success' : 'neutral'}>
            {row.isActive ? common('active') : common('inactive')}
          </StatusPill>
        ),
      },
      {
        id: 'actions',
        header: common('actions'),
        align: 'end',
        cell: (row) => (
          <div className="flex justify-end">
            <IconButton
              label={t('payNamed', { name: row.name })}
              icon={<HandCoinsIcon aria-hidden weight="duotone" className="size-5" />}
              onClick={() => {
                setPaying(row);
              }}
            />
            <IconButton
              label={t('editNamed', { name: row.name })}
              icon={<PencilSimpleIcon aria-hidden weight="duotone" className="size-5" />}
              onClick={() => {
                setEditing(row);
              }}
            />
            <IconButton
              label={t('deleteNamed', { name: row.name })}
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
    [t, common, money],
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
      {suppliers.isError ? (
        <QueryState query={suppliers}>{() => null}</QueryState>
      ) : (
        <>
          <p className="mb-3 font-semibold">{t('totalDue', { amount: paisa(totalDue) })}</p>
          <DataTable
            caption={t('title')}
            columns={columns}
            rows={suppliers.data ?? []}
            getRowId={(row) => row.id}
            isLoading={suppliers.isPending}
            csvFilename="suppliers.csv"
            empty={<AdminEmptyState title={t('empty')} />}
          />
        </>
      )}
      {editing ? (
        <SupplierSheet
          supplier={editing === 'new' ? null : editing}
          onClose={() => {
            setEditing(null);
          }}
        />
      ) : null}
      {paying ? (
        <SupplierPaymentSheet
          supplier={paying}
          onClose={() => {
            setPaying(null);
          }}
        />
      ) : null}
      <ConfirmDialog
        open={deleting !== null}
        title={t('deleteTitle')}
        body={t('deleteBody', { name: deleting?.name ?? '' })}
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
