'use client';

import { ArrowUUpLeftIcon } from '@phosphor-icons/react/ssr';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { MoneyInput } from '@/components/admin/money-input';
import { ToggleField } from '@/components/admin/toggle-field';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import type { Locale } from '@/i18n/routing';
import { explainRefusal } from '@/lib/admin/orders/domain-errors';
import {
  type AdminOrder,
  type OrderPayment,
  PAYMENT_METHODS,
  type PaymentCreate,
  type PaymentMethod,
} from '@/lib/admin/orders/types';
import { useRefusalMessage } from '@/lib/admin/orders/use-order-actions';
import { adminKeys } from '@/lib/admin/query-keys';
import { useStaffSession } from '@/lib/admin/staff-session';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { formatDateTime, formatTaka, fromPaisa, toPaisa } from '@/lib/format';

import { Panel } from './panel';

function positive(paisa: number | null, max: number | null): string | undefined {
  if (paisa === null || paisa <= 0) return 'pricePositive';
  if (Number.isNaN(paisa)) return 'invalidAmount';
  return max !== null && paisa > max ? 'tooMuch' : undefined;
}

function PaymentForm({ order }: { order: AdminOrder }) {
  const t = useTranslations('adminOrders.payments');
  const form = useTranslations('adminCommon.form');
  const refusal = useRefusalMessage();
  const due = Math.max(0, toPaisa(order.due));
  const [amount, setAmount] = useState<number | null>(due > 0 ? due : null);
  const [method, setMethod] = useState<PaymentMethod>('CASH');
  const [isAdvance, setIsAdvance] = useState(order.status !== 'DELIVERED');
  const [trxId, setTrxId] = useState('');
  const [note, setNote] = useState('');
  const [shown, setShown] = useState(false);
  const needsTrx = method === 'BKASH' || method === 'NAGAD';
  const errors = {
    amount: positive(amount, null),
    trxId: needsTrx && trxId.trim() === '' ? 'required' : undefined,
  };
  const message = (key: string | undefined) =>
    shown && key ? (key === 'tooMuch' ? t('tooMuch') : form(key)) : undefined;
  const add = useAdminMutation({
    mutationFn: (body: PaymentCreate) =>
      explainRefusal(
        async () =>
          unwrap(
            await adminApi.POST('/api/v1/admin/orders/{id}/payments', {
              params: { path: { id: order.id } },
              body,
            }),
          ),
        refusal,
      ),
    successMessage: t('added'),
    invalidate: [adminKeys.resource('orders')],
    onSuccess: () => {
      setShown(false);
      setTrxId('');
      setNote('');
    },
  });
  return (
    <form
      noValidate
      className="mt-4 flex flex-col gap-3 border-t border-line pt-4"
      onSubmit={(event) => {
        event.preventDefault();
        setShown(true);
        if (errors.amount || errors.trxId || amount === null) return;
        add.mutate({
          amount: fromPaisa(amount),
          method,
          isAdvance,
          ...(trxId.trim() ? { trxId: trxId.trim() } : {}),
          ...(note.trim() ? { note: note.trim() } : {}),
        });
      }}
    >
      <h3 className="font-semibold">{t('add')}</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <MoneyInput
          label={t('amount')}
          value={amount}
          onChange={setAmount}
          error={message(errors.amount)}
        />
        <Select
          label={t('methodLabel')}
          options={PAYMENT_METHODS.map((value) => ({ value, label: t(`method.${value}`) }))}
          value={method}
          onChange={(event) => {
            setMethod(event.target.value as PaymentMethod);
          }}
        />
        {method !== 'CASH' ? (
          <Input
            label={t('trxId')}
            value={trxId}
            maxLength={60}
            error={message(errors.trxId)}
            onChange={(event) => {
              setTrxId(event.target.value);
            }}
          />
        ) : null}
        <Input
          label={t('note')}
          value={note}
          maxLength={200}
          onChange={(event) => {
            setNote(event.target.value);
          }}
        />
      </div>
      <ToggleField
        label={t('advance')}
        hint={t('advanceHint')}
        checked={isAdvance}
        onChange={setIsAdvance}
      />
      <Button type="submit" disabled={add.isPending} className="self-end">
        {t('record')}
      </Button>
    </form>
  );
}

function RefundDialog({
  order,
  payment,
  onClose,
}: {
  order: AdminOrder;
  payment: OrderPayment;
  onClose: () => void;
}) {
  const t = useTranslations('adminOrders.payments');
  const common = useTranslations('adminCommon');
  const form = useTranslations('adminCommon.form');
  const locale = useLocale() as Locale;
  const refusal = useRefusalMessage();
  const max = toPaisa(payment.refundable);
  const [amount, setAmount] = useState<number | null>(max);
  const [note, setNote] = useState('');
  const [shown, setShown] = useState(false);
  const error = positive(amount, max);
  const refund = useAdminMutation({
    mutationFn: (body: { amount: string; note?: string }) =>
      explainRefusal(
        async () =>
          unwrap(
            await adminApi.POST('/api/v1/admin/orders/{id}/payments/{paymentId}/refund', {
              params: { path: { id: order.id, paymentId: payment.id } },
              body,
            }),
          ),
        refusal,
      ),
    successMessage: t('refunded'),
    invalidate: [adminKeys.resource('orders')],
    onSuccess: onClose,
  });
  return (
    <Dialog
      open
      onClose={onClose}
      title={t('refundTitle')}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            {common('cancel')}
          </Button>
          <Button
            variant="danger"
            disabled={refund.isPending}
            onClick={() => {
              setShown(true);
              if (error || amount === null) return;
              refund.mutate({
                amount: fromPaisa(amount),
                ...(note.trim() ? { note: note.trim() } : {}),
              });
            }}
          >
            {t('refund')}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        <p>{t('refundBody', { amount: formatTaka(max, locale) })}</p>
        <MoneyInput
          label={t('amount')}
          value={amount}
          onChange={setAmount}
          error={shown && error ? (error === 'tooMuch' ? t('tooMuch') : form(error)) : undefined}
        />
        <Input
          label={t('note')}
          value={note}
          maxLength={200}
          onChange={(event) => {
            setNote(event.target.value);
          }}
        />
      </div>
    </Dialog>
  );
}

/** Money received for the order: advances, cash at the door, refunds as negative rows. */
export function OrderPaymentsCard({ order }: { order: AdminOrder }) {
  const t = useTranslations('adminOrders.payments');
  const locale = useLocale() as Locale;
  const { can } = useStaffSession();
  const [refunding, setRefunding] = useState<OrderPayment | null>(null);
  const writable = can('payments:write') && order.status !== 'CANCELLED';

  return (
    <Panel title={t('title')}>
      {order.payments.length === 0 ? (
        <p className="text-ink-muted">{t('none')}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {order.payments.map((payment) => {
            const amount = toPaisa(payment.amount);
            return (
              <li key={payment.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
                <span
                  className={
                    amount < 0 ? 'font-semibold text-danger tabular' : 'font-semibold tabular'
                  }
                >
                  {formatTaka(amount, locale)}
                </span>
                <span>{t(`method.${payment.method}`)}</span>
                {payment.isAdvance ? (
                  <span className="text-xs font-semibold text-earth-800">{t('advanceTag')}</span>
                ) : null}
                {payment.refundOfId ? (
                  <span className="text-xs font-semibold text-danger">{t('refundTag')}</span>
                ) : null}
                {payment.trxId ? (
                  <span className="text-xs text-ink-muted tabular">
                    {t('trxShown', { trxId: payment.trxId })}
                  </span>
                ) : null}
                <span className="text-xs text-ink-muted">
                  {formatDateTime(payment.receivedAt, locale)} · {payment.receivedBy?.name ?? '—'}
                </span>
                {payment.note ? <span className="w-full text-sm">{payment.note}</span> : null}
                {writable && !payment.refundOfId && toPaisa(payment.refundable) > 0 ? (
                  <Button
                    variant="ghost"
                    className="ml-auto"
                    onClick={() => {
                      setRefunding(payment);
                    }}
                  >
                    <ArrowUUpLeftIcon aria-hidden className="size-4" />
                    {t('refund')}
                  </Button>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
      {writable ? <PaymentForm key={order.due} order={order} /> : null}
      {refunding ? (
        <RefundDialog
          order={order}
          payment={refunding}
          onClose={() => {
            setRefunding(null);
          }}
        />
      ) : null}
    </Panel>
  );
}
