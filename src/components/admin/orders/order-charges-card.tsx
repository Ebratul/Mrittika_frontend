'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { MoneyInput } from '@/components/admin/money-input';
import { Button } from '@/components/ui/button';
import type { Locale } from '@/i18n/routing';
import { explainRefusal } from '@/lib/admin/orders/domain-errors';
import type { AdminOrder } from '@/lib/admin/orders/types';
import { useRefusalMessage } from '@/lib/admin/orders/use-order-actions';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { formatTaka, fromPaisa, toPaisa } from '@/lib/format';

import { Panel } from './panel';

function amountError(paisa: number | null, required: boolean): string | undefined {
  if (paisa === null) return required ? 'required' : undefined;
  if (Number.isNaN(paisa)) return 'invalidAmount';
  return paisa < 0 ? 'invalidAmount' : undefined;
}

/** "Set delivery charge" with the zone's suggestion, and the discount; the server recomputes the total. */
export function OrderChargesCard({ order }: { order: AdminOrder }) {
  const t = useTranslations('adminOrders.charges');
  const form = useTranslations('adminCommon.form');
  const locale = useLocale() as Locale;
  const refusal = useRefusalMessage();
  const suggested = order.suggestedCharge === null ? null : toPaisa(order.suggestedCharge);
  const [charge, setCharge] = useState<number | null>(
    order.deliveryCharge === null ? suggested : toPaisa(order.deliveryCharge),
  );
  const [discount, setDiscount] = useState<number | null>(toPaisa(order.discount));
  const [shown, setShown] = useState(false);
  const errors = { charge: amountError(charge, true), discount: amountError(discount, false) };
  const show = (key: string | undefined) => (shown && key ? form(key) : undefined);
  const save = useAdminMutation({
    mutationFn: (body: { deliveryCharge: string; discount: string }) =>
      explainRefusal(
        async () =>
          unwrap(
            await adminApi.PATCH('/api/v1/admin/orders/{id}/charges', {
              params: { path: { id: order.id } },
              body,
            }),
          ),
        refusal,
      ),
    successMessage: t('saved'),
    invalidate: [adminKeys.resource('orders')],
  });
  return (
    <Panel title={t('title')}>
      <form
        noValidate
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setShown(true);
          if (errors.charge || errors.discount || charge === null) return;
          save.mutate({ deliveryCharge: fromPaisa(charge), discount: fromPaisa(discount ?? 0) });
        }}
      >
        {order.deliveryChargePending ? (
          <p className="rounded-sm bg-turmeric-50 px-3 py-2 text-sm text-turmeric-900">
            {t('pendingNote')}
          </p>
        ) : null}
        <MoneyInput
          label={t('deliveryCharge')}
          hint={
            suggested === null
              ? t('noSuggestion')
              : t('suggested', { amount: formatTaka(suggested, locale) })
          }
          value={charge}
          onChange={setCharge}
          error={show(errors.charge)}
        />
        <MoneyInput
          label={t('discount')}
          value={discount}
          onChange={setDiscount}
          error={show(errors.discount)}
        />
        <div className="flex flex-wrap gap-2">
          {suggested !== null && charge !== suggested ? (
            <Button
              variant="ghost"
              onClick={() => {
                setCharge(suggested);
              }}
            >
              {t('useSuggested')}
            </Button>
          ) : null}
          <Button type="submit" disabled={save.isPending} className="ml-auto">
            {order.deliveryChargePending ? t('set') : t('update')}
          </Button>
        </div>
      </form>
    </Panel>
  );
}
