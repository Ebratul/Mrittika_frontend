'use client';

import { CheckCircleIcon, CircleIcon, XCircleIcon } from '@phosphor-icons/react/ssr';
import { useLocale, useTranslations } from 'next-intl';

import type { Locale } from '@/i18n/routing';
import type { TrackedOrder } from '@/lib/checkout/queries';
import { cn } from '@/lib/cn';
import { formatDateTime, formatTaka, toPaisa } from '@/lib/format';

const FLOW = [
  'PENDING_CONFIRMATION',
  'CONFIRMED',
  'PREPARING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
] as const;

type OrderStatusName = TrackedOrder['status'];

function OrderTimeline({
  status,
  timeline,
}: {
  status: OrderStatusName;
  timeline: TrackedOrder['timeline'];
}) {
  const t = useTranslations('track');
  const statusLabel = useTranslations('account.status');
  const locale = useLocale() as Locale;
  const reached = (step: OrderStatusName) => timeline.find((entry) => entry.status === step);
  const steps: OrderStatusName[] =
    status === 'CANCELLED' ? [...FLOW.filter((step) => reached(step)), 'CANCELLED'] : [...FLOW];
  const currentIndex = steps.indexOf(status);

  return (
    <section aria-labelledby="order-timeline" className="flex flex-col gap-3">
      <h2 id="order-timeline" className="text-lg font-semibold">
        {t('timeline')}
      </h2>
      <ol className="flex flex-col gap-0">
        {steps.map((step, index) => {
          const entry = reached(step);
          const done = index <= currentIndex;
          const Icon = step === 'CANCELLED' ? XCircleIcon : done ? CheckCircleIcon : CircleIcon;
          return (
            <li
              key={step}
              aria-current={step === status ? 'step' : undefined}
              className="relative flex gap-3 pb-4 last:pb-0"
            >
              {index < steps.length - 1 ? (
                <span
                  aria-hidden
                  className={cn(
                    'absolute top-7 bottom-0 left-3 w-0.5 -translate-x-1/2',
                    index < currentIndex ? 'bg-primary' : 'bg-line',
                  )}
                />
              ) : null}
              <Icon
                aria-hidden
                weight={done ? 'fill' : 'regular'}
                className={cn(
                  'size-6 shrink-0',
                  step === 'CANCELLED' ? 'text-danger' : done ? 'text-primary' : 'text-ink-muted',
                )}
              />
              <span className="flex flex-col">
                <span className={cn('font-semibold', !done && 'text-ink-muted')}>
                  {statusLabel(step)}
                </span>
                {entry ? (
                  <span className="text-sm text-ink-muted">{formatDateTime(entry.at, locale)}</span>
                ) : null}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function MoneyRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={cn('flex items-baseline justify-between gap-4', strong && 'font-semibold')}>
      <dt>{label}</dt>
      <dd className="text-right tabular">{value}</dd>
    </div>
  );
}

/** Status, lines and money exactly as the API reports them; nothing is recomputed here. */
export function OrderStatus({ order }: { order: TrackedOrder }) {
  const t = useTranslations('track');
  const locale = useLocale() as Locale;
  const money = (amount: string) => formatTaka(toPaisa(amount), locale);
  const discount = toPaisa(order.discount);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1 text-sm text-ink-muted">
          <span>{t('placedAt', { date: formatDateTime(order.createdAt, locale) })}</span>
          {order.scheduledAt ? (
            <span>{t('scheduledAt', { date: formatDateTime(order.scheduledAt, locale) })}</span>
          ) : null}
          {order.zoneName ? <span>{t('zone', { zone: order.zoneName })}</span> : null}
        </div>
        <OrderTimeline status={order.status} timeline={order.timeline} />
        <section aria-labelledby="order-items" className="flex flex-col gap-3">
          <h2 id="order-items" className="text-lg font-semibold">
            {t('items')}
          </h2>
          <ul className="flex flex-col divide-y divide-line rounded-md border border-line bg-surface">
            {order.items.map((item, index) => (
              <li key={`${item.nameBn}-${String(index)}`} className="flex flex-wrap gap-x-4 p-4">
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-semibold">{item.name}</span>
                  <span className="text-sm text-ink-muted">
                    {[item.variantLabel, t('quantity', { count: item.quantity })]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </span>
                <span className="font-semibold tabular">{money(item.lineTotal)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <aside className="flex flex-col gap-3 rounded-md border border-line bg-surface p-5 lg:sticky lg:top-40">
        <dl className="flex flex-col gap-2">
          <MoneyRow label={t('subtotal')} value={money(order.subtotal)} />
          <MoneyRow
            label={t('deliveryCharge')}
            value={
              order.deliveryChargePending || order.deliveryCharge === null
                ? t('pending')
                : money(order.deliveryCharge)
            }
          />
          {discount > 0 ? (
            <MoneyRow label={t('discount')} value={formatTaka(-discount, locale)} />
          ) : null}
          <div className="border-t border-line pt-2">
            <MoneyRow
              strong
              label={order.deliveryChargePending ? t('totalProvisional') : t('total')}
              value={money(order.total)}
            />
          </div>
          <MoneyRow label={t('paid')} value={money(order.paid)} />
          <MoneyRow strong label={t('due')} value={money(order.due)} />
        </dl>
        {order.deliveryChargePending ? (
          <p className="rounded-sm bg-tint px-3 py-2 text-sm text-ink-muted">{t('pendingNote')}</p>
        ) : null}
      </aside>
    </div>
  );
}
