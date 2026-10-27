'use client';

import { CheckCircleIcon, MapPinIcon, MoneyIcon, PhoneIcon } from '@phosphor-icons/react/ssr';
import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { AdminEmptyState } from '@/components/admin/admin-empty-state';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { MoneyInput } from '@/components/admin/money-input';
import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { StatusPill } from '@/components/admin/status-pill';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import type { Locale } from '@/i18n/routing';
import { dhakaDay } from '@/lib/admin/dates';
import { explainRefusal } from '@/lib/admin/orders/domain-errors';
import { mapLink } from '@/lib/admin/orders/schedule';
import { ORDER_STATUS_TONE } from '@/lib/admin/orders/tones';
import type { RiderDelivery } from '@/lib/admin/orders/types';
import { useRefusalMessage } from '@/lib/admin/orders/use-order-actions';
import { adminKeys } from '@/lib/admin/query-keys';
import { useStaffSession } from '@/lib/admin/staff-session';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { formatDateTime, formatTaka, fromPaisa, toPaisa } from '@/lib/format';

const RIDER_KEY = adminKeys.resource('rider');

function CashDialog({ delivery, onClose }: { delivery: RiderDelivery; onClose: () => void }) {
  const t = useTranslations('adminRider');
  const common = useTranslations('adminCommon');
  const form = useTranslations('adminCommon.form');
  const locale = useLocale() as Locale;
  const refusal = useRefusalMessage();
  const due = toPaisa(delivery.due);
  const [amount, setAmount] = useState<number | null>(due);
  const [shown, setShown] = useState(false);
  const error =
    amount === null || amount <= 0
      ? form('pricePositive')
      : Number.isNaN(amount)
        ? form('invalidAmount')
        : amount > due
          ? t('overDue')
          : undefined;
  const collect = useAdminMutation({
    mutationFn: (value: number) =>
      explainRefusal(
        async () =>
          unwrap(
            await adminApi.POST('/api/v1/rider/deliveries/{id}/cash', {
              params: { path: { id: delivery.id } },
              body: { amount: fromPaisa(value) },
            }),
          ),
        refusal,
      ),
    successMessage: t('cashRecorded'),
    invalidate: [RIDER_KEY],
    onSuccess: onClose,
  });
  return (
    <Dialog
      open
      onClose={onClose}
      title={t('collectTitle', { orderNo: delivery.orderNo })}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            {common('cancel')}
          </Button>
          <Button
            disabled={collect.isPending}
            onClick={() => {
              setShown(true);
              if (!error && amount !== null) collect.mutate(amount);
            }}
          >
            {t('collect')}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        <p>{t('dueNow', { amount: formatTaka(due, locale) })}</p>
        <MoneyInput
          label={t('cashAmount')}
          value={amount}
          onChange={setAmount}
          error={shown ? error : undefined}
        />
      </div>
    </Dialog>
  );
}

function DeliveryCard({
  delivery,
  onCollect,
  onDeliver,
}: {
  delivery: RiderDelivery;
  onCollect: () => void;
  onDeliver: () => void;
}) {
  const t = useTranslations('adminRider');
  const status = useTranslations('adminCommon.orderStatus');
  const locale = useLocale() as Locale;
  const due = toPaisa(delivery.due);
  const out = delivery.status === 'OUT_FOR_DELIVERY';
  return (
    <li className="flex flex-col gap-3 rounded-md border border-line bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-lg font-semibold tabular">{delivery.orderNo}</span>
        <StatusPill tone={ORDER_STATUS_TONE[delivery.status]}>{status(delivery.status)}</StatusPill>
      </div>
      <div>
        <p className="font-semibold">{delivery.contactName}</p>
        <p className="text-sm">
          {delivery.address.line}
          {delivery.address.landmark ? ` (${delivery.address.landmark})` : ''}
          {delivery.address.zoneName ? ` · ${delivery.address.zoneName}` : ''}
        </p>
        {delivery.scheduledAt ? (
          <p className="text-sm text-ink-muted">{formatDateTime(delivery.scheduledAt, locale)}</p>
        ) : null}
      </div>
      <ul className="text-sm">
        {delivery.items.map((item, index) => (
          <li key={`${item.nameBn}-${String(index)}`}>
            {item.quantity} × {item.nameBn}
            {item.variantLabelBn ? ` · ${item.variantLabelBn}` : ''}
          </li>
        ))}
      </ul>
      <dl className="grid grid-cols-3 gap-2 text-sm tabular">
        <div>
          <dt className="text-ink-muted">{t('total')}</dt>
          <dd className="font-semibold">{formatTaka(toPaisa(delivery.total), locale)}</dd>
        </div>
        <div>
          <dt className="text-ink-muted">{t('paid')}</dt>
          <dd className="font-semibold">{formatTaka(toPaisa(delivery.paid), locale)}</dd>
        </div>
        <div>
          <dt className="text-ink-muted">{t('due')}</dt>
          <dd className={due > 0 ? 'font-semibold text-danger' : 'font-semibold'}>
            {formatTaka(due, locale)}
          </dd>
        </div>
      </dl>
      <div className="grid grid-cols-2 gap-2">
        <a
          href={`tel:${delivery.contactPhone}`}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-sm border border-line-strong font-semibold hover:border-primary hover:text-primary"
        >
          <PhoneIcon aria-hidden weight="duotone" className="size-5" />
          {t('call')}
        </a>
        <a
          href={mapLink([
            delivery.address.line,
            delivery.address.landmark,
            delivery.address.zoneName,
          ])}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-sm border border-line-strong font-semibold hover:border-primary hover:text-primary"
        >
          <MapPinIcon aria-hidden weight="duotone" className="size-5" />
          {t('map')}
        </a>
        {out && due > 0 ? (
          <Button size="lg" variant="secondary" onClick={onCollect}>
            <MoneyIcon aria-hidden weight="duotone" className="size-5" />
            {t('collect')}
          </Button>
        ) : null}
        {out ? (
          <Button size="lg" onClick={onDeliver} className={due > 0 ? '' : 'col-span-2'}>
            <CheckCircleIcon aria-hidden weight="duotone" className="size-5" />
            {t('delivered')}
          </Button>
        ) : null}
      </div>
    </li>
  );
}

/** The rider's own deliveries for a day, built for a phone held in one hand. */
export function RiderScreen() {
  const t = useTranslations('adminRider');
  const locale = useLocale() as Locale;
  const { user } = useStaffSession();
  const refusal = useRefusalMessage();
  const [date, setDate] = useState(() => dhakaDay());
  const [collecting, setCollecting] = useState<RiderDelivery | null>(null);
  const [delivering, setDelivering] = useState<RiderDelivery | null>(null);
  const linked = Boolean(user?.riderId);
  const deliveries = useQuery({
    queryKey: adminKeys.list('rider', { date }),
    queryFn: async () =>
      unwrap(await adminApi.GET('/api/v1/rider/deliveries', { params: { query: { date } } })),
    enabled: linked,
    refetchInterval: 60_000,
  });
  const deliver = useAdminMutation({
    mutationFn: (id: string) =>
      explainRefusal(
        async () =>
          unwrap(
            await adminApi.POST('/api/v1/rider/deliveries/{id}/delivered', {
              params: { path: { id } },
            }),
          ),
        refusal,
      ),
    successMessage: t('markedDelivered'),
    invalidate: [RIDER_KEY],
    onSuccess: () => {
      setDelivering(null);
    },
  });

  return (
    <>
      <PageHeader
        title={t('title')}
        description={t('intro')}
        actions={
          <label className="flex flex-col gap-1 text-xs font-semibold text-ink-muted">
            {t('date')}
            <input
              type="date"
              value={date}
              onChange={(event) => {
                if (event.target.value) setDate(event.target.value);
              }}
              className="min-h-11 rounded-sm border border-line-strong bg-surface px-3 text-base text-ink focus-visible:border-primary"
            />
          </label>
        }
      />
      {!linked ? (
        <AdminEmptyState title={t('notLinked')} body={t('notLinkedBody')} />
      ) : (
        <QueryState query={deliveries}>
          {(rows) =>
            rows.length === 0 ? (
              <AdminEmptyState title={t('empty')} />
            ) : (
              <ul className="mx-auto flex max-w-xl flex-col gap-3">
                {rows.map((delivery) => (
                  <DeliveryCard
                    key={delivery.id}
                    delivery={delivery}
                    onCollect={() => {
                      setCollecting(delivery);
                    }}
                    onDeliver={() => {
                      setDelivering(delivery);
                    }}
                  />
                ))}
              </ul>
            )
          }
        </QueryState>
      )}
      {collecting ? (
        <CashDialog
          delivery={collecting}
          onClose={() => {
            setCollecting(null);
          }}
        />
      ) : null}
      <ConfirmDialog
        open={delivering !== null}
        title={t('deliverTitle', { orderNo: delivering?.orderNo ?? '' })}
        body={
          delivering && toPaisa(delivering.due) > 0
            ? t('deliverBodyDue', {
                amount: formatTaka(toPaisa(delivering.due), locale),
              })
            : t('deliverBody')
        }
        confirmLabel={t('delivered')}
        busy={deliver.isPending}
        onConfirm={() => {
          if (delivering) deliver.mutate(delivering.id);
        }}
        onClose={() => {
          setDelivering(null);
        }}
      />
    </>
  );
}
