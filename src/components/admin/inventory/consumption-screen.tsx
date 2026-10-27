'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { AdminEmptyState } from '@/components/admin/admin-empty-state';
import { DataTable, type DataTableColumn } from '@/components/admin/data-table';
import { PageHeader } from '@/components/admin/page-header';
import { StatusPill } from '@/components/admin/status-pill';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Select } from '@/components/ui/select';
import { cleanQuantity, quantityError } from '@/lib/admin/accounts/quantity';
import type { MovementWrite, StockMovement } from '@/lib/admin/accounts/types';
import { useFieldMessage } from '@/lib/admin/accounts/use-field-message';
import { useAmounts } from '@/lib/admin/accounts/use-money';
import { dhakaDay } from '@/lib/admin/dates';
import { blankToNull, isClean, optionalText } from '@/lib/admin/form-checks';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';

type KitchenType = 'CONSUMPTION' | 'WASTE';

/** The kitchen's sheet for today: what was used and what was thrown away, item by item. */
export function ConsumptionScreen() {
  const t = useTranslations('adminInventory.kitchen');
  const labels = useTranslations('adminAccounts');
  const message = useFieldMessage();
  const { quantity: showQuantity, locale } = useAmounts();
  const today = dhakaDay();
  const [itemId, setItemId] = useState('');
  const [type, setType] = useState<KitchenType>('CONSUMPTION');
  const [quantity, setQuantity] = useState('');
  const [note, setNote] = useState('');
  const [shown, setShown] = useState(false);

  const statement = useQuery({
    queryKey: adminKeys.list('stock', { date: today }),
    queryFn: async () =>
      unwrap(
        await adminApi.GET('/api/v1/admin/inventory/statement', {
          params: { query: { date: today } },
        }),
      ),
  });
  const movements = useQuery({
    queryKey: adminKeys.list('movements', { date: today }),
    queryFn: async () =>
      unwrap(
        await adminApi.GET('/api/v1/admin/inventory/movements', {
          params: { query: { date: today } },
        }),
      ),
  });
  const rows = statement.data?.rows ?? [];
  const selected = rows.find((row) => row.itemId === itemId);
  const errors = {
    itemId: itemId ? undefined : 'required',
    quantity: quantityError(quantity),
    note: optionalText(note, 500),
  };
  const show = (error: string | undefined) => (shown ? message(error) : undefined);
  const save = useAdminMutation({
    mutationFn: async (body: MovementWrite) =>
      unwrap(await adminApi.POST('/api/v1/admin/inventory/movements', { body })),
    successMessage: t('saved'),
    invalidate: [adminKeys.resource('stock'), adminKeys.resource('movements')],
    onSuccess: () => {
      setQuantity('');
      setNote('');
      setShown(false);
    },
  });
  const nameOf = (row: { nameBn: string; nameEn: string }) =>
    locale === 'en' && row.nameEn ? row.nameEn : row.nameBn;

  const columns = useMemo<DataTableColumn<StockMovement>[]>(
    () => [
      {
        id: 'item',
        header: t('item'),
        cell: (row) => <span className="font-semibold">{row.itemNameBn}</span>,
      },
      {
        id: 'type',
        header: t('type'),
        cell: (row) => (
          <StatusPill tone={row.type === 'WASTE' ? 'danger' : 'info'}>
            {labels(`movement.${row.type}`)}
          </StatusPill>
        ),
      },
      {
        id: 'quantity',
        header: t('quantity'),
        align: 'end',
        cell: (row) => showQuantity(row.quantity),
      },
      { id: 'by', header: t('by'), hideOnMobile: true, cell: (row) => row.createdBy?.name ?? '—' },
      { id: 'note', header: t('note'), hideOnMobile: true, cell: (row) => row.note ?? '—' },
    ],
    [t, labels, showQuantity],
  );
  const kitchenRows = (movements.data ?? []).filter(
    (row) => row.type === 'CONSUMPTION' || row.type === 'WASTE',
  );

  return (
    <>
      <PageHeader title={t('title')} description={t('intro', { date: today })} />
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setShown(true);
          if (!isClean(errors)) return;
          save.mutate({
            itemId,
            type,
            quantity: cleanQuantity(quantity),
            note: blankToNull(note),
          });
        }}
        className="mb-6 grid gap-4 rounded-md border border-line bg-surface p-4 md:grid-cols-2"
      >
        <Select
          label={t('item')}
          value={itemId}
          placeholder={t('pickItem')}
          options={rows.map((row) => ({ value: row.itemId, label: nameOf(row) }))}
          hint={
            selected
              ? t('inStock', {
                  quantity: showQuantity(selected.closing),
                  unit: labels(`unit.${selected.unit}`),
                })
              : undefined
          }
          error={show(errors.itemId)}
          onChange={(event) => {
            setItemId(event.target.value);
          }}
        />
        <SegmentedControl
          legend={t('type')}
          name="kitchen-movement"
          value={type}
          options={[
            { value: 'CONSUMPTION', label: labels('movement.CONSUMPTION') },
            { value: 'WASTE', label: labels('movement.WASTE') },
          ]}
          onChange={setType}
        />
        <Input
          label={
            selected ? t('quantityIn', { unit: labels(`unit.${selected.unit}`) }) : t('quantity')
          }
          inputMode="decimal"
          required
          value={quantity}
          error={show(errors.quantity)}
          onChange={(event) => {
            setQuantity(event.target.value);
          }}
        />
        <Input
          label={t('note')}
          value={note}
          error={show(errors.note)}
          onChange={(event) => {
            setNote(event.target.value);
          }}
        />
        <div className="md:col-span-2">
          <Button type="submit" disabled={save.isPending}>
            {save.isPending ? t('saving') : t('submit')}
          </Button>
        </div>
      </form>
      <h2 className="mb-3 text-lg font-semibold">{t('todayTitle')}</h2>
      <DataTable
        caption={t('todayTitle')}
        columns={columns}
        rows={kitchenRows}
        getRowId={(row) => row.id}
        isLoading={movements.isPending}
        empty={<AdminEmptyState title={t('empty')} />}
      />
    </>
  );
}
