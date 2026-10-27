'use client';

import { PhoneIcon } from '@phosphor-icons/react/ssr';
import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { MoneyInput } from '@/components/admin/money-input';
import { orderHref } from '@/components/admin/orders/order-links';
import { Fact, Panel } from '@/components/admin/orders/panel';
import { ReasonDialog } from '@/components/admin/orders/reason-dialog';
import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { StatusPill } from '@/components/admin/status-pill';
import { Button, buttonClasses } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { BOOKING_STATUS_TONE } from '@/lib/admin/orders/tones';
import { type AdminBooking, PAYMENT_METHODS, type PaymentMethod } from '@/lib/admin/orders/types';
import { useZones } from '@/lib/admin/orders/use-zones';
import { adminKeys } from '@/lib/admin/query-keys';
import { useStaffSession } from '@/lib/admin/staff-session';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { formatDate, formatDateTime, formatTaka, fromPaisa, toPaisa } from '@/lib/format';

const BOOKING_KEYS = [adminKeys.resource('bookings'), adminKeys.resource('orders')] as const;

function amountError(paisa: number | null): string | undefined {
  if (paisa === null) return 'pricePositive';
  if (Number.isNaN(paisa)) return 'invalidAmount';
  return paisa > 0 ? undefined : 'pricePositive';
}

function QuoteForm({ booking }: { booking: AdminBooking }) {
  const t = useTranslations('adminBookings');
  const form = useTranslations('adminCommon.form');
  const suggested = booking.quotedAmount ?? booking.estimate ?? null;
  const [amount, setAmount] = useState<number | null>(
    suggested === null ? null : toPaisa(suggested),
  );
  const [note, setNote] = useState(booking.quoteNote ?? '');
  const [shown, setShown] = useState(false);
  const error = amountError(amount);
  const quote = useAdminMutation({
    mutationFn: async (body: { quotedAmount: string; note: string | null }) =>
      unwrap(
        await adminApi.POST('/api/v1/admin/bookings/{id}/quote', {
          params: { path: { id: booking.id } },
          body,
        }),
      ),
    successMessage: t('quoted'),
    invalidate: BOOKING_KEYS,
  });
  return (
    <Panel title={booking.status === 'QUOTED' ? t('requote') : t('quote')}>
      <form
        noValidate
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setShown(true);
          if (error || amount === null) return;
          quote.mutate({ quotedAmount: fromPaisa(amount), note: note.trim() || null });
        }}
      >
        <MoneyInput
          label={t('quotedAmount')}
          value={amount}
          onChange={setAmount}
          error={shown && error ? form(error) : undefined}
        />
        <Textarea
          label={t('quoteNote')}
          value={note}
          maxLength={1000}
          onChange={(event) => {
            setNote(event.target.value);
          }}
        />
        <Button type="submit" disabled={quote.isPending} className="self-end">
          {t('sendQuote')}
        </Button>
      </form>
    </Panel>
  );
}

function ConfirmForm({ booking }: { booking: AdminBooking }) {
  const t = useTranslations('adminBookings');
  const payments = useTranslations('adminOrders.payments');
  const form = useTranslations('adminCommon.form');
  const zones = useZones();
  const [zoneId, setZoneId] = useState('');
  const [amount, setAmount] = useState<number | null>(null);
  const [method, setMethod] = useState<PaymentMethod>('CASH');
  const [trxId, setTrxId] = useState('');
  const [shown, setShown] = useState(false);
  const errors = {
    zone: zoneId ? undefined : 'required',
    amount: amountError(amount),
    trxId: (method === 'BKASH' || method === 'NAGAD') && !trxId.trim() ? 'required' : undefined,
  };
  const show = (key: string | undefined) => (shown && key ? form(key) : undefined);
  const confirm = useAdminMutation({
    mutationFn: async (advance: { amount: string; method: PaymentMethod; trxId?: string }) =>
      unwrap(
        await adminApi.POST('/api/v1/admin/bookings/{id}/confirm', {
          params: { path: { id: booking.id } },
          body: { zoneId, advance },
        }),
      ),
    successMessage: t('confirmed'),
    invalidate: BOOKING_KEYS,
  });
  return (
    <Panel title={t('confirmTitle')}>
      <form
        noValidate
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setShown(true);
          if (errors.zone || errors.amount || errors.trxId || amount === null) return;
          confirm.mutate({
            amount: fromPaisa(amount),
            method,
            ...(trxId.trim() ? { trxId: trxId.trim() } : {}),
          });
        }}
      >
        <p className="text-sm text-ink-muted">{t('confirmIntro')}</p>
        <Select
          label={t('zone')}
          placeholder={t('zonePlaceholder')}
          options={(zones.data ?? []).map((zone) => ({ value: zone.id, label: zone.name }))}
          value={zoneId}
          error={show(errors.zone)}
          onChange={(event) => {
            setZoneId(event.target.value);
          }}
        />
        <MoneyInput
          label={t('advance')}
          value={amount}
          onChange={setAmount}
          error={show(errors.amount)}
        />
        <Select
          label={payments('methodLabel')}
          options={PAYMENT_METHODS.map((value) => ({ value, label: payments(`method.${value}`) }))}
          value={method}
          onChange={(event) => {
            setMethod(event.target.value as PaymentMethod);
          }}
        />
        {method !== 'CASH' ? (
          <Input
            label={payments('trxId')}
            value={trxId}
            maxLength={60}
            error={show(errors.trxId)}
            onChange={(event) => {
              setTrxId(event.target.value);
            }}
          />
        ) : null}
        <Button type="submit" disabled={confirm.isPending} className="self-end">
          {t('confirm')}
        </Button>
      </form>
    </Panel>
  );
}

function BookingDetail({ booking }: { booking: AdminBooking }) {
  const t = useTranslations('adminBookings');
  const locale = useLocale() as Locale;
  const { can } = useStaffSession();
  const [cancelling, setCancelling] = useState(false);
  const writable = can('bookings:write');
  const money = (value: string | null) =>
    value === null ? '—' : formatTaka(toPaisa(value), locale);
  const complete = useAdminMutation({
    mutationFn: async () =>
      unwrap(
        await adminApi.POST('/api/v1/admin/bookings/{id}/complete', {
          params: { path: { id: booking.id } },
        }),
      ),
    successMessage: t('completed'),
    invalidate: BOOKING_KEYS,
  });
  const cancel = useAdminMutation({
    mutationFn: async (reason: string) =>
      unwrap(
        await adminApi.POST('/api/v1/admin/bookings/{id}/cancel', {
          params: { path: { id: booking.id } },
          body: { reason },
        }),
      ),
    successMessage: t('cancelled'),
    invalidate: BOOKING_KEYS,
    onSuccess: () => {
      setCancelling(false);
    },
  });
  const open = booking.status !== 'COMPLETED' && booking.status !== 'CANCELLED';

  return (
    <>
      <PageHeader
        title={t('detailTitle', { ref: booking.ref })}
        description={t('requestedOn', { date: formatDateTime(booking.createdAt, locale) })}
        actions={
          <>
            {booking.order ? (
              <Link href={orderHref(booking.order.id)} className={buttonClasses('secondary')}>
                {t('openOrder', { orderNo: booking.order.orderNo })}
              </Link>
            ) : null}
            {writable && booking.status === 'CONFIRMED' ? (
              <Button
                disabled={complete.isPending}
                onClick={() => {
                  complete.mutate();
                }}
              >
                {t('complete')}
              </Button>
            ) : null}
            {writable && open ? (
              <Button
                variant="danger"
                onClick={() => {
                  setCancelling(true);
                }}
              >
                {t('cancel')}
              </Button>
            ) : null}
          </>
        }
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Panel
          title={t('event')}
          actions={
            <StatusPill tone={BOOKING_STATUS_TONE[booking.status]}>
              {t(`status.${booking.status}`)}
            </StatusPill>
          }
        >
          <dl className="flex flex-col gap-2">
            <Fact label={t('contact')}>{booking.contactName}</Fact>
            <Fact label={t('phone')}>
              <a
                href={`tel:${booking.contactPhone}`}
                className="inline-flex min-h-11 items-center gap-1 tabular text-primary underline-offset-2 hover:underline"
              >
                <PhoneIcon aria-hidden weight="duotone" className="size-5" />
                {booking.contactPhone}
              </a>
            </Fact>
            <Fact label={t('columns.eventDate')}>{formatDate(booking.eventDate, locale)}</Fact>
            <Fact label={t('columns.eventType')}>{t(`eventType.${booking.eventType}`)}</Fact>
            <Fact label={t('columns.guests')}>{booking.guests}</Fact>
            <Fact label={t('venue')}>{booking.venue}</Fact>
            <Fact label={t('menu')}>
              {booking.programMenu
                ? t('menuLine', {
                    name: booking.programMenu.nameBn,
                    perHead: money(booking.programMenu.perHeadPrice),
                  })
                : '—'}
            </Fact>
            <Fact label={t('estimate')}>{money(booking.estimate)}</Fact>
            <Fact label={t('columns.quoted')}>{money(booking.quotedAmount)}</Fact>
            {booking.quoteNote ? <Fact label={t('quoteNote')}>{booking.quoteNote}</Fact> : null}
            <Fact label={t('advance')}>{money(booking.advanceAmount)}</Fact>
            {booking.notes ? <Fact label={t('notes')}>{booking.notes}</Fact> : null}
            {booking.cancelReason ? (
              <Fact label={t('cancelReason')}>{booking.cancelReason}</Fact>
            ) : null}
          </dl>
        </Panel>
        <div className="flex flex-col gap-4">
          {writable && (booking.status === 'REQUESTED' || booking.status === 'QUOTED') ? (
            <QuoteForm key={booking.quotedAmount ?? 'none'} booking={booking} />
          ) : null}
          {writable && booking.status === 'QUOTED' ? <ConfirmForm booking={booking} /> : null}
        </div>
      </div>
      <ReasonDialog
        open={cancelling}
        title={t('cancelTitle', { ref: booking.ref })}
        body={t('cancelBody')}
        confirmLabel={t('cancel')}
        busy={cancel.isPending}
        onConfirm={(reason) => {
          cancel.mutate(reason);
        }}
        onClose={() => {
          setCancelling(false);
        }}
      />
    </>
  );
}

export function BookingDetailScreen({ id }: { id: string }) {
  const booking = useQuery({
    queryKey: adminKeys.detail('bookings', id),
    queryFn: async () =>
      unwrap(await adminApi.GET('/api/v1/admin/bookings/{id}', { params: { path: { id } } })),
  });
  return <QueryState query={booking}>{(data) => <BookingDetail booking={data} />}</QueryState>;
}
