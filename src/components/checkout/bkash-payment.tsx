'use client';

import { DeviceMobileIcon } from '@phosphor-icons/react/ssr';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import type { Locale } from '@/i18n/routing';
import { ApiError } from '@/lib/api/errors';
import { type PaymentOutcome, payWithBkash } from '@/lib/checkout/bkash';
import { type TrackedOrder, useCheckoutSettings } from '@/lib/checkout/queries';
import { cn } from '@/lib/cn';
import { formatTaka, toPaisa } from '@/lib/format';

/** What became of the payment the customer is coming back from. */
export function PaymentNotice({ outcome }: { outcome: PaymentOutcome }) {
  const t = useTranslations('onlinePayment');
  return (
    <p
      role="status"
      className={cn(
        'rounded-md border bg-surface p-4 font-medium',
        outcome === 'success' && 'border-leaf-200 text-success',
        outcome === 'failed' && 'border-danger text-danger',
        (outcome === 'cancelled' || outcome === 'pending') && 'border-accent',
      )}
    >
      {t(`outcome.${outcome}`)}
    </p>
  );
}

/** Pays what the API says is due; shown while something is and bKash is on. */
export function BkashPayment({ order, phone }: { order: TrackedOrder; phone: string }) {
  const t = useTranslations('onlinePayment');
  const locale = useLocale() as Locale;
  const { settings } = useCheckoutSettings();
  const client = useQueryClient();
  const pay = useMutation({
    mutationFn: () => payWithBkash(order.orderNo, phone),
    onSuccess: async (leaving) => {
      if (!leaving) await client.invalidateQueries({ queryKey: ['track'] });
    },
  });
  const due = toPaisa(order.due);
  if (!settings.bkashOnline || due <= 0 || order.status === 'CANCELLED') return null;

  // Still true after success: the browser is on its way to bKash.
  const leaving = pay.isPending || pay.data === true;
  const checking = pay.error instanceof ApiError && pay.error.status === 409;
  return (
    <section className="flex flex-col items-start gap-3 rounded-md border border-line bg-surface p-5">
      <h2 className="text-lg font-semibold">{t('heading')}</h2>
      <p className="text-sm text-ink-muted">
        {settings.bkashDemo ? t('demo') : t('body')}
        {order.deliveryChargePending ? ` ${t('deliveryLater')}` : ''}
      </p>
      <Button
        size="lg"
        disabled={leaving}
        onClick={() => {
          pay.mutate();
        }}
      >
        <DeviceMobileIcon aria-hidden weight="duotone" className="size-5" />
        {leaving ? t('opening') : t('pay', { amount: formatTaka(due, locale) })}
      </Button>
      {pay.isError ? (
        <p role="alert" className="text-sm font-medium text-danger">
          {t(checking ? 'checking' : 'unavailable')}
        </p>
      ) : null}
    </section>
  );
}
