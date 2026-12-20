'use client';

import { PencilSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react/ssr';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { AdminEmptyState } from '@/components/admin/admin-empty-state';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { DataTable, type DataTableColumn } from '@/components/admin/data-table';
import { FormSheet } from '@/components/admin/form-sheet';
import { MoneyInput } from '@/components/admin/money-input';
import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useRiderOptions } from '@/lib/admin/accounts/queries';
import type { RiderPayout, RiderPayoutWrite } from '@/lib/admin/accounts/types';
import { useFieldMessage } from '@/lib/admin/accounts/use-field-message';
import { useAmounts } from '@/lib/admin/accounts/use-money';
import { dhakaDay } from '@/lib/admin/dates';
import { blankToNull, isClean, optionalText, requiredAmount } from '@/lib/admin/form-checks';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { fromPaisa, toPaisa } from '@/lib/format';

import { FilterSelect, RangeFilter } from './range-filter';

const PAGE_SIZE = 24;

function PayoutSheet({ payout, onClose }: { payout: RiderPayout | null; onClose: () => void }) {
  const t = useTranslations('adminExpenses.payouts');
  const common = useTranslations('adminCommon');
  const message = useFieldMessage();
  const riders = useRiderOptions();
  const [riderId, setRiderId] = useState(payout?.rider.id ?? '');
  const [date, setDate] = useState(payout?.date ?? dhakaDay());
  const [amount, setAmount] = useState<number | null>(payout ? toPaisa(payout.amount) : null);
  const [note, setNote] = useState(payout?.note ?? '');
  const [shown, setShown] = useState(false);
  const errors = {
    riderId: riderId ? undefined : 'required',
    date: date ? undefined : 'required',
    amount: requiredAmount(amount),
    note: optionalText(note, 500),
  };
  const show = (error: string | undefined) => (shown ? message(error) : undefined);
  const options = (riders.data ?? []).map((rider) => ({ value: rider.id, label: rider.name }));
  if (payout && !options.some((option) => option.value === payout.rider.id))
    options.push({ value: payout.rider.id, label: payout.rider.name });
  const save = useAdminMutation({
    mutationFn: async (body: RiderPayoutWrite) =>
      payout
        ? unwrap(
            await adminApi.PATCH('/api/v1/admin/rider-payouts/{id}', {
              params: { path: { id: payout.id } },
              body,
            }),
          )
        : unwrap(await adminApi.POST('/api/v1/admin/rider-payouts', { body })),
    successMessage: common('saved'),
    invalidate: [adminKeys.resource('rider-payouts'), adminKeys.resource('report')],
    onSuccess: onClose,
  });
  return (
    <FormSheet
      open
      onClose={onClose}
      title={payout ? t('edit') : t('new')}
      submitLabel={common('save')}
      busy={save.isPending}
      onSubmit={() => {
        setShown(true);
        if (!isClean(errors) || amount === null) return;
        save.mutate({ riderId, date, amount: fromPaisa(amount), note: blankToNull(note) });
      }}
    >
      <Select
        label={t('rider')}
        value={riderId}
        placeholder={t('pickRider')}
        options={options}
        error={show(errors.riderId)}
        onChange={(event) => {
          setRiderId(event.target.value);
        }}
      />
      <Input
        type="date"
        label={t('date')}
        value={date}
        max={dhakaDay()}
        error={show(errors.date)}
        onChange={(event) => {
          setDate(event.target.value);
        }}
      />
      <MoneyInput
        label={t('amount')}
        required
        value={amount}
        error={show(errors.amount)}
        onChange={setAmount}
      />
      <Textarea
        label={t('note')}
        value={note}
        error={show(errors.note)}
        onChange={(event) => {
          setNote(event.target.value);
        }}
      />
    </FormSheet>
  );
}

export function RiderPayoutsScreen() {
  const t = useTranslations('adminExpenses.payouts');
  const labels = useTranslations('adminAccounts');
  const common = useTranslations('adminCommon');
  const { money } = useAmounts();
  const riders = useRiderOptions();
  const [page, setPage] = useState(1);
  const [range, setRange] = useState({ from: '', to: '' });
  const [riderId, setRiderId] = useState('');
  const [editing, setEditing] = useState<RiderPayout | 'new' | null>(null);
  const [deleting, setDeleting] = useState<RiderPayout | null>(null);
  const params = useMemo(
    () => ({
      page,
      pageSize: PAGE_SIZE,
      ...(range.from ? { from: range.from } : {}),
      ...(range.to ? { to: range.to } : {}),
      ...(riderId ? { riderId } : {}),
    }),
    [page, range, riderId],
  );
  const payouts = useQuery({
    queryKey: adminKeys.list('rider-payouts', params),
    queryFn: async () =>
      unwrap(await adminApi.GET('/api/v1/admin/rider-payouts', { params: { query: params } })),
    placeholderData: keepPreviousData,
  });
  const remove = useAdminMutation({
    mutationFn: async (id: string) => {
      const result = await adminApi.DELETE('/api/v1/admin/rider-payouts/{id}', {
        params: { path: { id } },
      });
      if (!result.response.ok) unwrap(result);
    },
    successMessage: common('deleted'),
    invalidate: [adminKeys.resource('rider-payouts'), adminKeys.resource('report')],
    onSuccess: () => {
      setDeleting(null);
    },
  });
  const columns = useMemo<DataTableColumn<RiderPayout>[]>(
    () => [
      {
        id: 'date',
        header: t('date'),
        cell: (row) => <span className="tabular">{row.date}</span>,
        csv: (row) => row.date,
      },
      {
        id: 'rider',
        header: t('rider'),
        cell: (row) => <span className="font-semibold">{row.rider.name}</span>,
        csv: (row) => row.rider.name,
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
              label={t('editNamed', { name: row.rider.name })}
              icon={<PencilSimpleIcon aria-hidden weight="duotone" className="size-5" />}
              onClick={() => {
                setEditing(row);
              }}
            />
            <IconButton
              label={t('deleteNamed', { name: row.rider.name })}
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
      {payouts.isError ? (
        <QueryState query={payouts}>{() => null}</QueryState>
      ) : (
        <DataTable
          caption={t('title')}
          columns={columns}
          rows={payouts.data?.data ?? []}
          getRowId={(row) => row.id}
          isLoading={payouts.isPending}
          pagination={{
            page,
            pageSize: PAGE_SIZE,
            total: payouts.data?.meta.total ?? 0,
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
                label={t('rider')}
                value={riderId}
                allLabel={labels('all')}
                options={(riders.data ?? []).map((rider) => ({
                  value: rider.id,
                  label: rider.name,
                }))}
                onChange={(value) => {
                  setRiderId(value);
                  setPage(1);
                }}
              />
            </>
          }
          csvFilename="rider-payouts.csv"
          empty={<AdminEmptyState title={t('empty')} />}
        />
      )}
      {editing ? (
        <PayoutSheet
          payout={editing === 'new' ? null : editing}
          onClose={() => {
            setEditing(null);
          }}
        />
      ) : null}
      <ConfirmDialog
        open={deleting !== null}
        title={t('deleteTitle')}
        body={t('deleteBody', { name: deleting?.rider.name ?? '' })}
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
