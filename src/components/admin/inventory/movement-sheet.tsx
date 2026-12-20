'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { FormSheet } from '@/components/admin/form-sheet';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { oneOf } from '@/lib/admin/accounts/enums';
import { cleanQuantity, quantityError } from '@/lib/admin/accounts/quantity';
import type { ManualMovementType, MovementWrite, StockRow } from '@/lib/admin/accounts/types';
import { useFieldMessage } from '@/lib/admin/accounts/use-field-message';
import { useAmounts } from '@/lib/admin/accounts/use-money';
import { blankToNull, isClean, optionalText, requiredText } from '@/lib/admin/form-checks';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';

/** Records consumption, waste or a corrected count for one item on the statement's day. */
export function MovementSheet({
  row,
  date,
  types,
  onClose,
}: {
  row: StockRow;
  date: string;
  types: readonly ManualMovementType[];
  onClose: () => void;
}) {
  const t = useTranslations('adminInventory.movement');
  const labels = useTranslations('adminAccounts');
  const common = useTranslations('adminCommon');
  const message = useFieldMessage();
  const { quantity: showQuantity, locale } = useAmounts();
  const [type, setType] = useState<ManualMovementType>(types[0] ?? 'CONSUMPTION');
  const [quantity, setQuantity] = useState('');
  const [note, setNote] = useState('');
  const [shown, setShown] = useState(false);
  const adjusting = type === 'ADJUSTMENT';
  const errors = {
    quantity: quantityError(quantity, { signed: adjusting }),
    note: adjusting ? requiredText(note, 500) : optionalText(note, 500),
  };
  const show = (error: string | undefined) => (shown ? message(error) : undefined);
  const name = locale === 'en' && row.nameEn ? row.nameEn : row.nameBn;
  const save = useAdminMutation({
    mutationFn: async (body: MovementWrite) =>
      unwrap(await adminApi.POST('/api/v1/admin/inventory/movements', { body })),
    successMessage: t('saved'),
    invalidate: [
      adminKeys.resource('stock'),
      adminKeys.resource('movements'),
      adminKeys.resource('report'),
    ],
    onSuccess: onClose,
  });
  return (
    <FormSheet
      open
      onClose={onClose}
      title={t('title', { name })}
      description={t('closingNow', {
        quantity: showQuantity(row.closing),
        unit: labels(`unit.${row.unit}`),
        date,
      })}
      submitLabel={common('save')}
      busy={save.isPending}
      onSubmit={() => {
        setShown(true);
        if (!isClean(errors)) return;
        save.mutate({
          itemId: row.itemId,
          date,
          type,
          quantity: cleanQuantity(quantity),
          note: blankToNull(note),
        });
      }}
    >
      <Select
        label={t('type')}
        value={type}
        options={types.map((code) => ({ value: code, label: labels(`movement.${code}`) }))}
        onChange={(event) => {
          setType(oneOf(types, event.target.value) ?? 'CONSUMPTION');
        }}
      />
      <Input
        label={t('quantity', { unit: labels(`unit.${row.unit}`) })}
        hint={adjusting ? t('adjustHint') : undefined}
        inputMode="decimal"
        required
        value={quantity}
        error={show(errors.quantity)}
        onChange={(event) => {
          setQuantity(event.target.value);
        }}
      />
      <Textarea
        label={adjusting ? t('reason') : t('note')}
        required={adjusting}
        value={note}
        error={show(errors.note)}
        onChange={(event) => {
          setNote(event.target.value);
        }}
      />
    </FormSheet>
  );
}
