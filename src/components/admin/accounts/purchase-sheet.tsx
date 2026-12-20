'use client';

import { PlusIcon, TrashIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { FormSheet } from '@/components/admin/form-sheet';
import { MoneyInput } from '@/components/admin/money-input';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { oneOf, PURCHASE_CATEGORIES } from '@/lib/admin/accounts/enums';
import { cleanQuantity, lineTotalPaisa, quantityError } from '@/lib/admin/accounts/quantity';
import { useInventoryItems, useSuppliers } from '@/lib/admin/accounts/queries';
import type { Purchase, PurchaseCategory, PurchaseWrite } from '@/lib/admin/accounts/types';
import { useFieldMessage } from '@/lib/admin/accounts/use-field-message';
import { useAmounts } from '@/lib/admin/accounts/use-money';
import { dhakaDay } from '@/lib/admin/dates';
import { blankToNull, isClean, optionalText, requiredAmount } from '@/lib/admin/form-checks';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { fromPaisa, toPaisa } from '@/lib/format';

interface LineDraft {
  key: number;
  itemId: string;
  quantity: string;
  unitCost: number | null;
}

let nextKey = 0;
const blankLine = (): LineDraft => ({ key: ++nextKey, itemId: '', quantity: '', unitCost: null });

function linesOf(purchase: Purchase | null): LineDraft[] {
  if (!purchase) return [blankLine()];
  return purchase.lines.map((line) => ({
    key: ++nextKey,
    itemId: line.itemId ?? '',
    quantity: line.quantity.replace(/\.?0+$/, ''),
    unitCost: toPaisa(line.unitCost),
  }));
}

/** Quick purchase entry: lines from stock items, what was paid on the spot, the due worked out as you type. */
export function PurchaseSheet({
  purchase,
  onClose,
}: {
  purchase: Purchase | null;
  onClose: () => void;
}) {
  const t = useTranslations('adminPurchases');
  const labels = useTranslations('adminAccounts');
  const common = useTranslations('adminCommon');
  const message = useFieldMessage();
  const { paisa, locale } = useAmounts();
  const items = useInventoryItems();
  const suppliers = useSuppliers();
  const [date, setDate] = useState(purchase?.date ?? dhakaDay());
  const [supplierId, setSupplierId] = useState(purchase?.supplier?.id ?? '');
  const [category, setCategory] = useState<PurchaseCategory>(purchase?.category ?? 'GROCERY');
  const [lines, setLines] = useState<LineDraft[]>(() => linesOf(purchase));
  const [paid, setPaid] = useState<number | null>(purchase ? toPaisa(purchase.paidAmount) : null);
  const [note, setNote] = useState(purchase?.note ?? '');
  const [shown, setShown] = useState(false);

  const itemOptions = useMemo(() => {
    const all = items.data ?? [];
    const inCategory = all.filter((item) => item.category === category);
    const list = inCategory.length > 0 ? inCategory : all;
    return list.map((item) => ({
      value: item.id,
      label: locale === 'en' && item.nameEn ? item.nameEn : item.nameBn,
    }));
  }, [items.data, category, locale]);

  const lineErrors = lines.map((line) => ({
    itemId: line.itemId ? undefined : 'required',
    quantity: quantityError(line.quantity),
    unitCost: requiredAmount(line.unitCost),
  }));
  const linesClean = lineErrors.every((errors) => isClean(errors));
  const totalPaisa = lines.reduce(
    (sum, line, index) =>
      lineErrors[index] && isClean(lineErrors[index]) && line.unitCost !== null
        ? sum + lineTotalPaisa(line.quantity, line.unitCost)
        : sum,
    0,
  );
  const paidPaisa = paid ?? 0;
  const errors = {
    date: date ? undefined : 'required',
    lines: lines.length > 0 ? undefined : 'linesRequired',
    paid:
      paid !== null && Number.isNaN(paid)
        ? 'invalidAmount'
        : linesClean && paidPaisa > totalPaisa
          ? 'paidOverTotal'
          : undefined,
    note: optionalText(note, 500),
  };
  const show = (error: string | undefined) => (shown ? message(error) : undefined);

  const save = useAdminMutation({
    mutationFn: async (body: PurchaseWrite) =>
      purchase
        ? unwrap(
            await adminApi.PUT('/api/v1/admin/purchases/{id}', {
              params: { path: { id: purchase.id } },
              body,
            }),
          )
        : unwrap(await adminApi.POST('/api/v1/admin/purchases', { body })),
    successMessage: (saved) => t('saved', { due: paisa(toPaisa(saved.due)) }),
    invalidate: [
      adminKeys.resource('purchases'),
      adminKeys.resource('suppliers'),
      adminKeys.resource('stock'),
      adminKeys.resource('report'),
    ],
    onSuccess: onClose,
  });

  function patchLine(key: number, patch: Partial<LineDraft>) {
    setLines((current) => current.map((line) => (line.key === key ? { ...line, ...patch } : line)));
  }

  return (
    <FormSheet
      open
      onClose={onClose}
      title={purchase ? t('edit') : t('new')}
      description={t('sheetIntro')}
      submitLabel={common('save')}
      busy={save.isPending}
      onSubmit={() => {
        setShown(true);
        if (!isClean(errors) || !linesClean) return;
        save.mutate({
          date,
          category,
          supplierId: supplierId || null,
          lines: lines.map((line) => ({
            itemId: line.itemId,
            quantity: cleanQuantity(line.quantity),
            unitCost: fromPaisa(line.unitCost ?? 0),
          })),
          paidAmount: fromPaisa(paidPaisa),
          note: blankToNull(note),
        });
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          type="date"
          label={t('date')}
          required
          value={date}
          max={dhakaDay()}
          error={show(errors.date)}
          onChange={(event) => {
            setDate(event.target.value);
          }}
        />
        <Select
          label={t('category')}
          value={category}
          options={PURCHASE_CATEGORIES.map((code) => ({
            value: code,
            label: labels(`purchaseCategory.${code}`),
          }))}
          onChange={(event) => {
            setCategory(oneOf(PURCHASE_CATEGORIES, event.target.value) ?? 'GROCERY');
          }}
        />
      </div>
      <Select
        label={t('supplier')}
        value={supplierId}
        placeholder={t('noSupplier')}
        options={(suppliers.data ?? [])
          .filter((supplier) => supplier.isActive || supplier.id === supplierId)
          .map((supplier) => ({ value: supplier.id, label: supplier.name }))}
        onChange={(event) => {
          setSupplierId(event.target.value);
        }}
      />
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-sm font-semibold">{t('lines')}</legend>
        {lines.map((line, index) => {
          const lineError = lineErrors[index];
          const lineTotal =
            lineError && isClean(lineError) && line.unitCost !== null
              ? paisa(lineTotalPaisa(line.quantity, line.unitCost))
              : '—';
          return (
            <div
              key={line.key}
              className="grid grid-cols-2 items-start gap-2 rounded-sm border border-line p-3 sm:grid-cols-[minmax(0,1fr)_6rem_8rem_auto]"
            >
              <div className="col-span-2 sm:col-span-1">
                <Select
                  label={t('item', { index: index + 1 })}
                  value={line.itemId}
                  placeholder={t('pickItem')}
                  options={itemOptions}
                  error={show(lineError?.itemId)}
                  onChange={(event) => {
                    const item = items.data?.find(
                      (candidate) => candidate.id === event.target.value,
                    );
                    patchLine(line.key, {
                      itemId: event.target.value,
                      unitCost: line.unitCost ?? (item ? toPaisa(item.unitCost) : null),
                    });
                  }}
                />
              </div>
              <Input
                label={t('quantity')}
                inputMode="decimal"
                value={line.quantity}
                error={show(lineError?.quantity)}
                onChange={(event) => {
                  patchLine(line.key, { quantity: event.target.value });
                }}
              />
              <MoneyInput
                label={t('unitCost')}
                value={line.unitCost}
                error={show(lineError?.unitCost)}
                onChange={(value) => {
                  patchLine(line.key, { unitCost: value });
                }}
              />
              <div className="col-span-2 flex items-center justify-between gap-2 sm:col-span-1 sm:flex-col sm:items-end sm:pt-7">
                <span className="text-sm font-semibold tabular">{lineTotal}</span>
                <IconButton
                  label={common('removeRow', { index: index + 1 })}
                  icon={<TrashIcon aria-hidden weight="duotone" className="size-5" />}
                  disabled={lines.length === 1}
                  onClick={() => {
                    setLines((current) => current.filter((other) => other.key !== line.key));
                  }}
                  className="hover:text-danger"
                />
              </div>
            </div>
          );
        })}
        {shown && errors.lines ? (
          <p className="text-sm font-medium text-danger">{message(errors.lines)}</p>
        ) : null}
        <Button
          variant="secondary"
          onClick={() => {
            setLines((current) => [...current, blankLine()]);
          }}
          className="self-start"
        >
          <PlusIcon aria-hidden className="size-5" />
          {t('addLine')}
        </Button>
      </fieldset>
      <MoneyInput
        label={t('paid')}
        hint={t('paidHint')}
        value={paid}
        error={show(errors.paid)}
        onChange={setPaid}
      />
      <dl className="grid grid-cols-2 gap-1 rounded-sm bg-rice-100 p-3 text-sm">
        <dt>{t('total')}</dt>
        <dd className="text-right font-semibold tabular">{paisa(totalPaisa)}</dd>
        <dt>{t('due')}</dt>
        <dd className="text-right font-semibold tabular" aria-live="polite">
          {paisa(Math.max(0, totalPaisa - paidPaisa))}
        </dd>
      </dl>
      <p className="text-sm text-ink-muted">{t('serverFinal')}</p>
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
