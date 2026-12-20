'use client';

import { WarningCircleIcon } from '@phosphor-icons/react/ssr';
import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { type ReactNode, useRef, useState } from 'react';
import type { UseFormReturn } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { browserApi } from '@/lib/api/browser';
import { ApiError, type ApiErrorBody, isApiErrorBody, unwrap } from '@/lib/api/errors';
import { type CartLine, useCart } from '@/lib/cart';
import { newIdempotencyKey, orderNotes, toCheckoutItems } from '@/lib/checkout/order-lines';
import { useDeliveryZones } from '@/lib/checkout/queries';
import {
  type CheckoutField,
  type CheckoutInput,
  checkoutSchema,
  type CheckoutStep,
  type CheckoutValues,
  needsTrxId,
  STEP_FIELDS,
} from '@/lib/checkout/schema';
import { toScheduledAt } from '@/lib/checkout/slots';
import { formatDateTime, formatTaka, fromPaisa, toBanglaDigits, toPaisa } from '@/lib/format';
import { Routes } from '@/lib/routes';

type Quote = Awaited<ReturnType<typeof fetchQuote>>;
type QuoteItem = Quote['items'][number];

async function fetchQuote(
  locale: Locale,
  items: ReturnType<typeof toCheckoutItems>,
  scheduledAt: string,
  signal?: AbortSignal,
) {
  return unwrap(
    await browserApi.POST('/api/v1/checkout/quote', {
      params: { query: { locale } },
      body: { items, scheduledAt },
      signal,
    }),
  );
}

function quoteKey(item: QuoteItem): string {
  return item.setMenuId
    ? `setMenu:${item.setMenuId}`
    : `${item.productId ?? ''}:${item.variantId ?? ''}`;
}

/** PRICE_CHANGED carries the server's lines and subtotal in `details`, the same shape as a quote. */
function priceDetails(error: ApiErrorBody): Pick<Quote, 'items' | 'subtotal'> | null {
  const details = error.details as { items?: unknown; subtotal?: unknown } | null;
  if (!details || !Array.isArray(details.items) || typeof details.subtotal !== 'string')
    return null;
  return { items: details.items as QuoteItem[], subtotal: details.subtotal };
}

const API_FIELDS: Record<string, CheckoutField> = {
  'contact.name': 'name',
  'contact.phone': 'phone',
  zoneId: 'zoneId',
  'address.line': 'address',
  'address.landmark': 'landmark',
  scheduledAt: 'time',
  notes: 'notes',
  paymentIntent: 'paymentIntent',
  trxId: 'trxId',
};

function stepOf(field: CheckoutField): CheckoutStep {
  if ((STEP_FIELDS.contact as readonly string[]).includes(field)) return 'contact';
  if ((STEP_FIELDS.delivery as readonly string[]).includes(field)) return 'delivery';
  return 'payment';
}

interface Failure {
  message: string;
  step?: CheckoutStep;
}

export function ReviewStep({
  form,
  lines,
  subtotal,
  onPlaced,
  goTo,
}: {
  form: UseFormReturn<CheckoutInput, unknown, CheckoutValues>;
  lines: readonly CartLine[];
  subtotal: number;
  onPlaced: (order: {
    orderNo: string;
    phone: string;
    paymentIntent: string;
    payNow: boolean;
  }) => void;
  goTo: (step: CheckoutStep) => void;
}) {
  const t = useTranslations('checkout');
  const locale = useLocale() as Locale;
  const zones = useDeliveryZones(locale);
  const parsed = checkoutSchema.safeParse(form.getValues());
  const values = parsed.success ? parsed.data : null;
  const items = toCheckoutItems(lines);
  const scheduledAt = values ? toScheduledAt(values.date, values.time) : '';

  const quote = useQuery({
    queryKey: ['checkout-quote', locale, scheduledAt, items],
    enabled: values !== null && items.length > 0,
    staleTime: 0,
    retry: false,
    queryFn: ({ signal }) => fetchQuote(locale, items, scheduledAt, signal),
  });

  const [conflict, setConflict] = useState<Pick<Quote, 'items' | 'subtotal'> | null>(null);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);
  const attempt = useRef<{ key: string; signature: string } | null>(null);

  const server = conflict ?? quote.data ?? null;
  const byKey = new Map((server?.items ?? []).map((item) => [quoteKey(item), item]));
  const changes = lines.flatMap((line) => {
    const item = byKey.get(line.key);
    const newPaisa = item ? toPaisa(item.unitPrice) : null;
    return newPaisa !== null && newPaisa !== line.unitPricePaisa
      ? [{ line, oldPaisa: line.unitPricePaisa, newPaisa }]
      : [];
  });
  const priceChanged =
    server !== null && (changes.length > 0 || toPaisa(server.subtotal) !== subtotal);
  const money = (paisa: number) => formatTaka(paisa, locale);
  const nameOf = (line: CartLine) => (locale === 'en' && line.nameEn ? line.nameEn : line.nameBn);

  function acceptPrices() {
    useCart.setState(({ lines: current }) => ({
      lines: current.map((line) => {
        const item = byKey.get(line.key);
        return item ? { ...line, unitPricePaisa: toPaisa(item.unitPrice) } : line;
      }),
    }));
    setConflict(null);
    setFailure(null);
  }

  function explain(error: unknown, response: Response): Failure {
    if (response.status === 429) return { message: t('errors.tooMany') };
    if (!isApiErrorBody(error)) return { message: t('errors.generic') };
    switch (error.code) {
      case 'PRICE_CHANGED':
        setConflict(priceDetails(error));
        return { message: t('review.priceChangedBody') };
      case 'LEAD_TIME':
        return { message: t('errors.leadTime'), step: 'delivery' };
      case 'ITEM_UNAVAILABLE':
        return { message: t('errors.unavailable') };
      case 'UNPROCESSABLE':
        return { message: t('errors.zoneUnavailable'), step: 'delivery' };
      case 'IDEMPOTENCY_IN_PROGRESS':
        return { message: t('errors.inProgress') };
      case 'VALIDATION_FAILED': {
        const first = (Array.isArray(error.details) ? (error.details as unknown[]) : [])
          .map((detail) => {
            const path = (detail as { path?: unknown }).path;
            return API_FIELDS[Array.isArray(path) ? path.map(String).join('.') : String(path)];
          })
          .find((field) => field !== undefined);
        if (first) return { message: t('errors.fixFields'), step: stepOf(first) };
        break;
      }
    }
    return {
      message: error.requestId
        ? `${t('errors.generic')} ${t('errors.requestId', { id: error.requestId })}`
        : t('errors.generic'),
    };
  }

  async function place() {
    if (inFlight.current || !values || priceChanged) return;
    const body = {
      contact: { name: values.name, phone: values.phone },
      zoneId: values.zoneId,
      address: { line: values.address, landmark: values.landmark || null },
      scheduledAt,
      paymentIntent: values.paymentIntent,
      ...(needsTrxId(values) ? { trxId: values.trxId } : {}),
      expectedSubtotal: fromPaisa(subtotal),
      items,
      locale,
      notes: orderNotes(lines, values.notes),
    };
    const signature = JSON.stringify(body);
    // The same attempt keeps its key, so a retry after a dropped connection cannot place a second order.
    if (attempt.current?.signature !== signature)
      attempt.current = { key: newIdempotencyKey(), signature };
    const key = attempt.current.key;
    inFlight.current = true;
    setBusy(true);
    setFailure(null);
    try {
      const { data, error, response } = await browserApi.POST('/api/v1/checkout', {
        params: { header: { 'Idempotency-Key': key } },
        body,
      });
      if (data) {
        onPlaced({
          orderNo: data.orderNo,
          phone: values.phone,
          paymentIntent: values.paymentIntent,
          payNow: values.paymentIntent === 'BKASH' && values.bkashOnline,
        });
        return;
      }
      setFailure(explain(error, response));
    } catch {
      setFailure({ message: t('errors.network') });
    }
    inFlight.current = false;
    setBusy(false);
  }

  if (!values) return <Skeleton className="h-64" />;
  const zoneName = zones.data?.find((zone) => zone.id === values.zoneId)?.name ?? '';
  const phoneShown = locale === 'bn' ? toBanglaDigits(values.phone) : values.phone;

  const row = (label: string, value: ReactNode, step: CheckoutStep) => (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
      <dt className="text-sm font-semibold text-ink-muted">{label}</dt>
      <dd className="flex min-w-0 flex-1 flex-wrap items-baseline justify-end gap-x-3 text-right">
        <span className="break-words">{value}</span>
        <Link
          href={Routes.checkoutStep(step)}
          className="inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline"
        >
          {t('review.edit')}
        </Link>
      </dd>
    </div>
  );

  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-xl font-semibold">{t('review.heading')}</h2>

      <dl className="divide-y divide-line rounded-md border border-line bg-surface px-4">
        {row(t('review.contact'), `${values.name}, ${phoneShown}`, 'contact')}
        {row(
          t('review.delivery'),
          <>
            {[zoneName, values.address, values.landmark].filter(Boolean).join(', ')}
            <br />
            {formatDateTime(scheduledAt, locale)}
          </>,
          'delivery',
        )}
        {row(
          t('review.payment'),
          needsTrxId(values)
            ? `${t(`payment.${values.paymentIntent}`)} · ${values.trxId}`
            : t(`payment.${values.paymentIntent}`),
          'payment',
        )}
      </dl>

      <section
        aria-labelledby="review-items"
        aria-busy={quote.isFetching}
        className="flex flex-col gap-3"
      >
        <h3 id="review-items" className="text-lg font-semibold">
          {t('review.items')}
        </h3>
        {quote.isPending && !conflict ? (
          <p className="text-ink-muted">{t('review.loading')}</p>
        ) : quote.isError && !conflict ? (
          <QuoteError error={quote.error} onRetry={() => void quote.refetch()} />
        ) : server ? (
          <ul className="flex flex-col divide-y divide-line rounded-md border border-line bg-surface">
            {server.items.map((item) => (
              <li key={quoteKey(item)} className="flex flex-wrap gap-x-4 p-4">
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-semibold">{item.name}</span>
                  <span className="text-sm text-ink-muted">
                    {[
                      item.variantLabel,
                      `× ${locale === 'bn' ? toBanglaDigits(item.quantity) : String(item.quantity)}`,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </span>
                <span className="font-semibold tabular">{money(toPaisa(item.lineTotal))}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      {priceChanged ? (
        <section
          role="alert"
          className="flex flex-col gap-3 rounded-md border border-accent bg-surface p-4"
        >
          <p className="flex items-center gap-2 font-semibold">
            <WarningCircleIcon aria-hidden weight="duotone" className="size-6 text-turmeric-700" />
            {t('review.priceChangedTitle')}
          </p>
          <p className="text-sm">{t('review.priceChangedBody')}</p>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-ink-muted">
                <th scope="col" className="py-1 font-semibold">
                  {t('review.items')}
                </th>
                <th scope="col" className="py-1 text-right font-semibold">
                  {t('review.oldPrice')}
                </th>
                <th scope="col" className="py-1 text-right font-semibold">
                  {t('review.newPrice')}
                </th>
              </tr>
            </thead>
            <tbody>
              {changes.map(({ line, oldPaisa, newPaisa }) => (
                <tr key={line.key} className="border-t border-line">
                  <th scope="row" className="py-2 text-left font-normal">
                    {nameOf(line)}
                    {line.kind === 'product' && line.variantLabel ? ` (${line.variantLabel})` : ''}
                  </th>
                  <td className="py-2 text-right tabular">
                    <del>{money(oldPaisa)}</del>
                  </td>
                  <td className="py-2 text-right font-semibold tabular">{money(newPaisa)}</td>
                </tr>
              ))}
              <tr className="border-t border-line">
                <th scope="row" className="py-2 text-left font-semibold">
                  {t('review.subtotal')}
                </th>
                <td className="py-2 text-right tabular">
                  <del>{money(subtotal)}</del>
                </td>
                <td className="py-2 text-right font-semibold tabular">
                  {money(toPaisa(server.subtotal))}
                </td>
              </tr>
            </tbody>
          </table>
          <Button onClick={acceptPrices} className="self-start">
            {t('review.acceptPrices')}
          </Button>
        </section>
      ) : null}

      <dl className="flex flex-col gap-2 rounded-md border border-line bg-surface p-4">
        <div className="flex items-baseline justify-between gap-4">
          <dt>{t('review.subtotal')}</dt>
          <dd className="font-semibold tabular">
            {money(server ? toPaisa(server.subtotal) : subtotal)}
          </dd>
        </div>
        <div className="flex items-baseline justify-between gap-4">
          <dt>{t('review.deliveryCharge')}</dt>
          <dd className="text-ink-muted">{t('review.pending')}</dd>
        </div>
      </dl>

      {failure ? (
        <div
          role="alert"
          className="flex flex-col gap-2 rounded-md border border-danger bg-surface p-4"
        >
          <p className="font-medium text-danger">{failure.message}</p>
          {failure.step ? (
            <Button
              variant="secondary"
              className="self-start"
              onClick={() => {
                if (failure.step) goTo(failure.step);
              }}
            >
              {t(`steps.${failure.step}`)}
            </Button>
          ) : null}
        </div>
      ) : null}

      <Button
        size="lg"
        onClick={() => void place()}
        disabled={busy || priceChanged || !quote.isSuccess}
      >
        {busy
          ? t('review.placing')
          : values.paymentIntent === 'BKASH' && values.bkashOnline
            ? t('review.placeAndPay')
            : t('review.place')}
      </Button>
    </div>
  );
}

function QuoteError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const t = useTranslations('checkout');
  const code = error instanceof ApiError ? error.code : '';
  const message =
    code === 'LEAD_TIME'
      ? t('errors.leadTime')
      : code === 'ITEM_UNAVAILABLE'
        ? t('errors.unavailable')
        : t('errors.quoteFailed');
  return (
    <div
      role="alert"
      className="flex flex-col gap-2 rounded-md border border-danger bg-surface p-4"
    >
      <p className="font-medium text-danger">{message}</p>
      {code === 'LEAD_TIME' ? (
        <Link
          href={Routes.checkoutStep('delivery')}
          className="font-semibold text-primary hover:underline"
        >
          {t('steps.delivery')}
        </Link>
      ) : code === 'ITEM_UNAVAILABLE' ? (
        <Link href={Routes.cart} className="font-semibold text-primary hover:underline">
          {t('review.editCart')}
        </Link>
      ) : (
        <Button variant="secondary" className="self-start" onClick={onRetry}>
          {t('review.retry')}
        </Button>
      )}
    </div>
  );
}
