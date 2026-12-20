'use client';

import { MagnifyingGlassIcon } from '@phosphor-icons/react/ssr';
import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { type SyntheticEvent, useState } from 'react';

import { BkashPayment } from '@/components/checkout/bkash-payment';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import type { Locale } from '@/i18n/routing';
import { ApiError } from '@/lib/api/errors';
import { rememberLastOrder } from '@/lib/checkout/order-lines';
import { fetchTrackedOrder } from '@/lib/checkout/queries';
import { normalizeBdPhone } from '@/lib/phone';

import { OrderStatus } from './order-status';

const ORDER_NO = /^MCS-\d{6,}$/;

/** "mcs 123", "MCS000123" and "১২৩" all mean MCS-000123. */
function normalizeOrderNo(value: string): string {
  const compact = value
    .toUpperCase()
    .replace(/[০-৯]/g, (digit) => String(digit.charCodeAt(0) - 0x09e6))
    .replace(/\s/g, '');
  const digits = /^(?:MCS)?-?(\d+)$/.exec(compact)?.[1];
  return digits ? `MCS-${digits.padStart(6, '0')}` : compact;
}

interface Lookup {
  orderNo: string;
  phone: string;
}

/** Order number and phone must both match (API rule), so the result never shows someone else's order. */
export function TrackOrder({ initialOrderNo = '' }: { initialOrderNo?: string }) {
  const t = useTranslations('track');
  const locale = useLocale() as Locale;
  const [orderNoInput, setOrderNoInput] = useState(initialOrderNo);
  const [phoneInput, setPhoneInput] = useState('');
  const [errors, setErrors] = useState<{ orderNo?: string; phone?: string }>({});
  const [lookup, setLookup] = useState<Lookup | null>(null);

  const result = useQuery({
    queryKey: ['track', lookup?.orderNo, lookup?.phone, locale],
    enabled: lookup !== null,
    queryFn: ({ signal }) =>
      lookup ? fetchTrackedOrder(lookup.orderNo, lookup.phone, locale, signal) : null,
  });

  function onSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const orderNo = normalizeOrderNo(orderNoInput);
    const phone = normalizeBdPhone(phoneInput);
    const next = {
      orderNo: ORDER_NO.test(orderNo) ? undefined : t('errors.orderNo'),
      phone: phone ? undefined : t('errors.phone'),
    };
    setErrors(next);
    if (next.orderNo || next.phone || !phone) return;
    setOrderNoInput(orderNo);
    setLookup({ orderNo, phone });
    // Coming back from bKash lands on the order page, which then shows the order without asking again.
    rememberLastOrder(orderNo, phone);
  }

  const failure =
    result.error instanceof ApiError && result.error.status === 404
      ? t('notFound')
      : result.error instanceof ApiError && result.error.status === 429
        ? t('tooMany')
        : result.error
          ? t('generic')
          : null;

  return (
    <div className="flex flex-col gap-8">
      <form
        onSubmit={onSubmit}
        noValidate
        className="grid max-w-2xl gap-4 rounded-md border border-line bg-surface p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-start"
      >
        <Input
          label={t('orderNo')}
          error={errors.orderNo}
          autoComplete="off"
          autoCapitalize="characters"
          value={orderNoInput}
          onChange={(event) => {
            setOrderNoInput(event.target.value);
          }}
        />
        <Input
          label={t('phone')}
          error={errors.phone}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          value={phoneInput}
          onChange={(event) => {
            setPhoneInput(event.target.value);
          }}
        />
        <Button type="submit" size="lg" disabled={result.isFetching} className="sm:mt-7">
          <MagnifyingGlassIcon aria-hidden weight="duotone" className="size-5" />
          {t('submit')}
        </Button>
      </form>

      <div aria-live="polite" aria-busy={result.isFetching}>
        {lookup === null ? null : result.isPending ? (
          <Skeleton className="h-64" />
        ) : failure ? (
          <p role="alert" className="max-w-2xl rounded-md border border-line bg-surface p-5">
            {failure}
          </p>
        ) : result.data ? (
          <div className="flex flex-col gap-4">
            <h2 className="text-xl font-semibold tabular">{result.data.orderNo}</h2>
            <BkashPayment order={result.data} phone={lookup.phone} />
            <OrderStatus order={result.data} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
