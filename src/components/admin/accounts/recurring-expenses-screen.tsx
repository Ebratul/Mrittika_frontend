'use client';

import { PencilSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react/ssr';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { AdminEmptyState } from '@/components/admin/admin-empty-state';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { DataTable, type DataTableColumn } from '@/components/admin/data-table';
import { FormSheet } from '@/components/admin/form-sheet';
import { MoneyInput } from '@/components/admin/money-input';
import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { StatusPill } from '@/components/admin/status-pill';
import { ToggleField } from '@/components/admin/toggle-field';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { EXPENSE_CATEGORIES, oneOf, RECURRING_FREQUENCIES } from '@/lib/admin/accounts/enums';
import type {
  ExpenseCategoryCode,
  RecurringExpense,
  RecurringExpenseWrite,
  RecurringFrequency,
} from '@/lib/admin/accounts/types';
import { useFieldMessage } from '@/lib/admin/accounts/use-field-message';
import { useAmounts } from '@/lib/admin/accounts/use-money';
import { dhakaDay } from '@/lib/admin/dates';
import { blankToNull, isClean, optionalText, requiredAmount } from '@/lib/admin/form-checks';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { fromPaisa, toPaisa } from '@/lib/format';

import { filterClasses } from './range-filter';

function RecurringSheet({
  recurring,
  onClose,
}: {
  recurring: RecurringExpense | null;
  onClose: () => void;
}) {
  const t = useTranslations('adminExpenses.recurringForm');
  const labels = useTranslations('adminAccounts');
  const common = useTranslations('adminCommon');
  const message = useFieldMessage();
  const [category, setCategory] = useState<ExpenseCategoryCode>(
    recurring?.category.code ?? 'MARKETING',
  );
  const [amount, setAmount] = useState<number | null>(recurring ? toPaisa(recurring.amount) : null);
  const [frequency, setFrequency] = useState<RecurringFrequency>(recurring?.frequency ?? 'DAILY');
  const [startDate, setStartDate] = useState(recurring?.startDate ?? dhakaDay());
  const [endDate, setEndDate] = useState(recurring?.endDate ?? '');
  const [isActive, setIsActive] = useState(recurring?.isActive ?? true);
  const [note, setNote] = useState(recurring?.note ?? '');
  const [shown, setShown] = useState(false);
  const errors = {
    amount: requiredAmount(amount),
    startDate: startDate ? undefined : 'required',
    endDate: endDate && endDate < startDate ? 'endBeforeStart' : undefined,
    note: optionalText(note, 500),
  };
  const show = (error: string | undefined) => (shown ? message(error) : undefined);
  const save = useAdminMutation({
    mutationFn: async (body: RecurringExpenseWrite) =>
      recurring
        ? unwrap(
            await adminApi.PATCH('/api/v1/admin/expenses/recurring/{id}', {
              params: { path: { id: recurring.id } },
              body,
            }),
          )
        : unwrap(await adminApi.POST('/api/v1/admin/expenses/recurring', { body })),
    successMessage: common('saved'),
    invalidate: [adminKeys.resource('recurring-expenses')],
    onSuccess: onClose,
  });
  return (
    <FormSheet
      open
      onClose={onClose}
      title={recurring ? t('edit') : t('new')}
      description={t('hint')}
      submitLabel={common('save')}
      busy={save.isPending}
      onSubmit={() => {
        setShown(true);
        if (!isClean(errors) || amount === null) return;
        save.mutate({
          category,
          amount: fromPaisa(amount),
          frequency,
          startDate,
          endDate: endDate || null,
          isActive,
          note: blankToNull(note),
        });
      }}
    >
      <Select
        label={t('category')}
        value={category}
        options={EXPENSE_CATEGORIES.map((code) => ({
          value: code,
          label: labels(`expenseCategory.${code}`),
        }))}
        onChange={(event) => {
          setCategory(oneOf(EXPENSE_CATEGORIES, event.target.value) ?? 'OTHER');
        }}
      />
      <MoneyInput
        label={t('amount')}
        required
        value={amount}
        error={show(errors.amount)}
        onChange={setAmount}
      />
      <Select
        label={t('frequency')}
        value={frequency}
        options={RECURRING_FREQUENCIES.map((code) => ({
          value: code,
          label: labels(`frequency.${code}`),
        }))}
        onChange={(event) => {
          setFrequency(oneOf(RECURRING_FREQUENCIES, event.target.value) ?? 'DAILY');
        }}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          type="date"
          label={t('startDate')}
          value={startDate}
          error={show(errors.startDate)}
          onChange={(event) => {
            setStartDate(event.target.value);
          }}
        />
        <Input
          type="date"
          label={t('endDate')}
          hint={t('endDateHint')}
          value={endDate}
          error={show(errors.endDate)}
          onChange={(event) => {
            setEndDate(event.target.value);
          }}
        />
      </div>
      <ToggleField label={t('active')} checked={isActive} onChange={setIsActive} />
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

function PostForDay() {
  const t = useTranslations('adminExpenses.post');
  const [day, setDay] = useState(dhakaDay());
  const post = useAdminMutation({
    mutationFn: async (date: string) =>
      unwrap(
        await adminApi.POST('/api/v1/admin/expenses/recurring/post', {
          params: { query: { date } },
        }),
      ),
    successMessage: (result) => t('done', { count: result.posted, date: result.date }),
    invalidate: [adminKeys.resource('expenses'), adminKeys.resource('report')],
  });
  return (
    <section
      aria-labelledby="post-recurring"
      className="mb-6 flex flex-col gap-3 rounded-md border border-line bg-surface p-4"
    >
      <h2 id="post-recurring" className="text-lg font-semibold">
        {t('title')}
      </h2>
      <p className="text-sm text-ink-muted">{t('body')}</p>
      <div className="flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-1 text-sm font-semibold">
          {t('day')}
          <input
            type="date"
            value={day}
            max={dhakaDay()}
            onChange={(event) => {
              setDay(event.target.value);
            }}
            className={filterClasses}
          />
        </label>
        <Button
          variant="secondary"
          disabled={!day || post.isPending}
          onClick={() => {
            post.mutate(day);
          }}
        >
          {t('submit')}
        </Button>
      </div>
    </section>
  );
}

export function RecurringExpensesScreen() {
  const t = useTranslations('adminExpenses');
  const labels = useTranslations('adminAccounts');
  const common = useTranslations('adminCommon');
  const { money } = useAmounts();
  const [editing, setEditing] = useState<RecurringExpense | 'new' | null>(null);
  const [deleting, setDeleting] = useState<RecurringExpense | null>(null);
  const recurring = useQuery({
    queryKey: adminKeys.list('recurring-expenses'),
    queryFn: async () => unwrap(await adminApi.GET('/api/v1/admin/expenses/recurring')),
  });
  const remove = useAdminMutation({
    mutationFn: async (id: string) => {
      const result = await adminApi.DELETE('/api/v1/admin/expenses/recurring/{id}', {
        params: { path: { id } },
      });
      if (!result.response.ok) unwrap(result);
    },
    successMessage: common('deleted'),
    invalidate: [adminKeys.resource('recurring-expenses')],
    onSuccess: () => {
      setDeleting(null);
    },
  });
  const columns = useMemo<DataTableColumn<RecurringExpense>[]>(
    () => [
      {
        id: 'category',
        header: t('category'),
        cell: (row) => (
          <span className="font-semibold">{labels(`expenseCategory.${row.category.code}`)}</span>
        ),
        csv: (row) => row.category.code,
      },
      {
        id: 'amount',
        header: t('amount'),
        align: 'end',
        cell: (row) => money(row.amount),
        csv: (row) => row.amount,
      },
      {
        id: 'frequency',
        header: t('recurringForm.frequency'),
        cell: (row) => labels(`frequency.${row.frequency}`),
        csv: (row) => row.frequency,
      },
      {
        id: 'period',
        header: t('recurringForm.period'),
        hideOnMobile: true,
        cell: (row) => (
          <span className="tabular">
            {row.startDate} – {row.endDate ?? t('recurringForm.noEnd')}
          </span>
        ),
      },
      {
        id: 'status',
        header: t('recurringForm.status'),
        cell: (row) => (
          <StatusPill tone={row.isActive ? 'success' : 'neutral'}>
            {row.isActive ? t('recurringForm.running') : t('recurringForm.paused')}
          </StatusPill>
        ),
      },
      {
        id: 'actions',
        header: common('actions'),
        align: 'end',
        cell: (row) => {
          const name = labels(`expenseCategory.${row.category.code}`);
          return (
            <div className="flex justify-end">
              <IconButton
                label={t('recurringForm.editNamed', { name })}
                icon={<PencilSimpleIcon aria-hidden weight="duotone" className="size-5" />}
                onClick={() => {
                  setEditing(row);
                }}
              />
              <IconButton
                label={t('recurringForm.deleteNamed', { name })}
                icon={<TrashIcon aria-hidden weight="duotone" className="size-5" />}
                onClick={() => {
                  setDeleting(row);
                }}
                className="hover:text-danger"
              />
            </div>
          );
        },
      },
    ],
    [t, labels, common, money],
  );
  return (
    <>
      <PageHeader
        title={t('recurringTitle')}
        description={t('recurringIntro')}
        actions={
          <Button
            onClick={() => {
              setEditing('new');
            }}
          >
            <PlusIcon aria-hidden className="size-5" />
            {t('recurringForm.new')}
          </Button>
        }
      />
      <PostForDay />
      {recurring.isError ? (
        <QueryState query={recurring}>{() => null}</QueryState>
      ) : (
        <DataTable
          caption={t('recurringTitle')}
          columns={columns}
          rows={recurring.data ?? []}
          getRowId={(row) => row.id}
          isLoading={recurring.isPending}
          empty={<AdminEmptyState title={t('recurringEmpty')} />}
        />
      )}
      {editing ? (
        <RecurringSheet
          recurring={editing === 'new' ? null : editing}
          onClose={() => {
            setEditing(null);
          }}
        />
      ) : null}
      <ConfirmDialog
        open={deleting !== null}
        title={t('recurringForm.deleteTitle')}
        body={t('recurringForm.deleteBody')}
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
