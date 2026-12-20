'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { FormSheet } from '@/components/admin/form-sheet';
import { MoneyInput } from '@/components/admin/money-input';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { EXPENSE_CATEGORIES, oneOf, PAYMENT_METHODS } from '@/lib/admin/accounts/enums';
import type {
  Expense,
  ExpenseCategoryCode,
  ExpenseWrite,
  PaymentMethod,
} from '@/lib/admin/accounts/types';
import { useFieldMessage } from '@/lib/admin/accounts/use-field-message';
import { dhakaDay } from '@/lib/admin/dates';
import { blankToNull, isClean, optionalText, requiredAmount } from '@/lib/admin/form-checks';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { fromPaisa, toPaisa } from '@/lib/format';

/** One expense. A recurring posting keeps its day and category; only the amount, method and note change. */
export function ExpenseSheet({
  expense,
  onClose,
}: {
  expense: Expense | null;
  onClose: () => void;
}) {
  const t = useTranslations('adminExpenses');
  const labels = useTranslations('adminAccounts');
  const common = useTranslations('adminCommon');
  const message = useFieldMessage();
  const posting = expense?.recurringExpenseId != null;
  const [date, setDate] = useState(expense?.date ?? dhakaDay());
  const [category, setCategory] = useState<ExpenseCategoryCode>(expense?.category.code ?? 'GAS');
  const [amount, setAmount] = useState<number | null>(expense ? toPaisa(expense.amount) : null);
  const [method, setMethod] = useState<PaymentMethod>(expense?.method ?? 'CASH');
  const [note, setNote] = useState(expense?.note ?? '');
  const [shown, setShown] = useState(false);
  const errors = {
    date: date ? undefined : 'required',
    amount: requiredAmount(amount),
    note: optionalText(note, 500),
  };
  const show = (error: string | undefined) => (shown ? message(error) : undefined);
  const save = useAdminMutation({
    mutationFn: async (body: ExpenseWrite) => {
      if (!expense) return unwrap(await adminApi.POST('/api/v1/admin/expenses', { body }));
      const { amount: value, method: paidBy, note: text } = body;
      return unwrap(
        await adminApi.PATCH('/api/v1/admin/expenses/{id}', {
          params: { path: { id: expense.id } },
          body: posting ? { amount: value, method: paidBy, note: text } : { ...body },
        }),
      );
    },
    successMessage: common('saved'),
    invalidate: [adminKeys.resource('expenses'), adminKeys.resource('report')],
    onSuccess: onClose,
  });
  return (
    <FormSheet
      open
      onClose={onClose}
      title={expense ? t('edit') : t('new')}
      description={posting ? t('postingHint') : undefined}
      submitLabel={common('save')}
      busy={save.isPending}
      onSubmit={() => {
        setShown(true);
        if (!isClean(errors) || amount === null) return;
        save.mutate({
          date,
          category,
          amount: fromPaisa(amount),
          method,
          note: blankToNull(note),
        });
      }}
    >
      <Input
        type="date"
        label={t('date')}
        value={date}
        max={dhakaDay()}
        disabled={posting}
        error={show(errors.date)}
        onChange={(event) => {
          setDate(event.target.value);
        }}
      />
      <Select
        label={t('category')}
        value={category}
        disabled={posting}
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
        label={t('method')}
        value={method}
        options={PAYMENT_METHODS.map((code) => ({ value: code, label: labels(`method.${code}`) }))}
        onChange={(event) => {
          setMethod(oneOf(PAYMENT_METHODS, event.target.value) ?? 'CASH');
        }}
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
