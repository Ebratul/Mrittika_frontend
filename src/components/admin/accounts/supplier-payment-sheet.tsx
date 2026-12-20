'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { FormSheet } from '@/components/admin/form-sheet';
import { MoneyInput } from '@/components/admin/money-input';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { oneOf, PAYMENT_METHODS } from '@/lib/admin/accounts/enums';
import type { PaymentMethod, Supplier, SupplierPaymentWrite } from '@/lib/admin/accounts/types';
import { useFieldMessage } from '@/lib/admin/accounts/use-field-message';
import { useAmounts } from '@/lib/admin/accounts/use-money';
import { dhakaDay } from '@/lib/admin/dates';
import { blankToNull, isClean, optionalText, requiredAmount } from '@/lib/admin/form-checks';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { fromPaisa } from '@/lib/format';

/** A later payment to a supplier: the cash book's Creditor column. */
export function SupplierPaymentSheet({
  supplier,
  onClose,
}: {
  supplier: Supplier;
  onClose: () => void;
}) {
  const t = useTranslations('adminPurchases.payment');
  const labels = useTranslations('adminAccounts');
  const message = useFieldMessage();
  const { money } = useAmounts();
  const [amount, setAmount] = useState<number | null>(null);
  const [method, setMethod] = useState<PaymentMethod>('CASH');
  const [date, setDate] = useState(dhakaDay());
  const [note, setNote] = useState('');
  const [shown, setShown] = useState(false);
  const errors = {
    amount: requiredAmount(amount),
    date: date ? undefined : 'required',
    note: optionalText(note, 500),
  };
  const show = (error: string | undefined) => (shown ? message(error) : undefined);
  const save = useAdminMutation({
    mutationFn: async (body: SupplierPaymentWrite) =>
      unwrap(
        await adminApi.POST('/api/v1/admin/suppliers/{id}/payments', {
          params: { path: { id: supplier.id } },
          body,
        }),
      ),
    successMessage: t('saved'),
    invalidate: [adminKeys.resource('suppliers'), adminKeys.resource('report')],
    onSuccess: onClose,
  });
  return (
    <FormSheet
      open
      onClose={onClose}
      title={t('title', { name: supplier.name })}
      description={t('due', { amount: money(supplier.due) })}
      submitLabel={t('submit')}
      busy={save.isPending}
      onSubmit={() => {
        setShown(true);
        if (!isClean(errors) || amount === null) return;
        save.mutate({ amount: fromPaisa(amount), method, date, note: blankToNull(note) });
      }}
    >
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
