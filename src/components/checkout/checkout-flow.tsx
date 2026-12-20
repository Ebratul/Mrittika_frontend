'use client';

import { ArrowLeftIcon, ArrowRightIcon, ShoppingBagIcon } from '@phosphor-icons/react/ssr';
import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { type SyntheticEvent, useEffect, useRef, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { Button, buttonClasses } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { Link, useRouter } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { hasSignedInHint, useCustomer } from '@/lib/account/session';
import { track } from '@/lib/analytics';
import {
  type CartLine,
  selectHasUnsizedLine,
  selectSubtotalPaisa,
  useCart,
  useHydrated,
} from '@/lib/cart';
import { payWithBkash } from '@/lib/checkout/bkash';
import { rememberLastOrder } from '@/lib/checkout/order-lines';
import { useCheckoutSettings } from '@/lib/checkout/queries';
import {
  CHECKOUT_STEPS,
  type CheckoutInput,
  checkoutResolver,
  checkoutSchema,
  type CheckoutStep,
  type CheckoutValues,
  EMPTY_CHECKOUT,
  isCheckoutStep,
  STEP_FIELDS,
} from '@/lib/checkout/schema';
import { isOffered } from '@/lib/checkout/settings';
import { formatTaka } from '@/lib/format';
import { Routes } from '@/lib/routes';

import { CheckoutSteps } from './checkout-steps';
import { ContactStep } from './contact-step';
import { DeliveryStep } from './delivery-step';
import { PaymentStep } from './payment-step';
import { ReviewStep } from './review-step';

/** The first step whose fields do not pass yet; a reload or a hand-typed ?step= never skips ahead of it. */
function firstIncompleteStep(values: CheckoutInput): CheckoutStep | null {
  const result = checkoutSchema.safeParse(values);
  if (result.success) return null;
  const failed = new Set(result.error.issues.map((issue) => String(issue.path[0])));
  return (
    CHECKOUT_STEPS.find((step) =>
      (STEP_FIELDS[step] as readonly string[]).some((field) => failed.has(field)),
    ) ?? null
  );
}

export function CheckoutFlow() {
  const t = useTranslations('checkout');
  const cartT = useTranslations('cartPage');
  const router = useRouter();
  const searchParams = useSearchParams();
  const requested = searchParams.get('step');
  const step: CheckoutStep = isCheckoutStep(requested) ? requested : 'contact';
  const hydrated = useHydrated();
  const lines = useCart((state) => state.lines);
  const hasUnsized = useCart(selectHasUnsizedLine);
  const subtotal = useCart(selectSubtotalPaisa);
  const { settings } = useCheckoutSettings();
  const customer = useCustomer({ enabled: hydrated && hasSignedInHint() });
  const [placed, setPlaced] = useState(false);
  const began = useRef(false);

  const form = useForm<CheckoutInput, unknown, CheckoutValues>({
    resolver: checkoutResolver,
    defaultValues: EMPTY_CHECKOUT,
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });
  const { control, getValues, setValue, trigger } = form;

  const goTo = (next: CheckoutStep) => {
    router.push(Routes.checkoutStep(next));
  };

  useEffect(() => {
    const me = customer.data;
    if (!me) return;
    if (!getValues('name') && me.name) setValue('name', me.name);
    if (!getValues('phone')) setValue('phone', me.phone);
    const saved = me.addresses.find((address) => address.isDefault) ?? me.addresses[0];
    if (saved && !getValues('address')) {
      setValue('zoneId', saved.zone.id);
      setValue('address', saved.addressLine);
      setValue('landmark', saved.landmark ?? '');
    }
  }, [customer.data, getValues, setValue]);

  useEffect(() => {
    if (!hydrated || began.current || lines.length === 0) return;
    began.current = true;
    track('begin_checkout', { lines: lines.length, subtotalPaisa: subtotal });
  }, [hydrated, lines.length, subtotal]);

  useEffect(() => {
    if (placed) return;
    const missing = firstIncompleteStep(getValues());
    if (missing && CHECKOUT_STEPS.indexOf(missing) < CHECKOUT_STEPS.indexOf(step))
      router.replace(Routes.checkoutStep(missing));
  }, [step, placed, getValues, router]);

  const intent = useWatch({ control, name: 'paymentIntent' });
  useEffect(() => {
    if (!isOffered(intent, settings)) setValue('paymentIntent', 'COD');
    setValue('bkashOnline', settings.bkashOnline);
  }, [intent, settings, setValue]);

  async function onNext(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === 'review') return;
    const valid = await trigger([...STEP_FIELDS[step]], { shouldFocus: true });
    if (!valid) return;
    const next = CHECKOUT_STEPS[CHECKOUT_STEPS.indexOf(step) + 1];
    if (next) goTo(next);
  }

  async function onPlaced(order: {
    orderNo: string;
    phone: string;
    paymentIntent: string;
    payNow: boolean;
  }) {
    setPlaced(true);
    rememberLastOrder(order.orderNo, order.phone);
    track('purchase', {
      orderNo: order.orderNo,
      subtotalPaisa: subtotal,
      paymentIntent: order.paymentIntent,
    });
    useCart.getState().clear();
    if (order.payNow) {
      // The order exists whatever happens here; its page offers the payment again.
      const opened = await payWithBkash(order.orderNo, order.phone).catch(() => null);
      if (opened) return;
      if (opened === null) {
        router.replace(Routes.orderPayment(order.orderNo, 'failed'));
        return;
      }
    }
    router.replace(Routes.order(order.orderNo));
  }

  if (!hydrated || placed) return <Skeleton className="h-96" />;
  if (hasUnsized)
    return (
      <EmptyState
        icon={<ShoppingBagIcon weight="duotone" className="size-7" />}
        title={cartT('chooseSizeFirst')}
        body={cartT('intro')}
        action={
          <Link href={Routes.cart} className={buttonClasses('primary')}>
            {cartT('title')}
          </Link>
        }
      />
    );
  if (lines.length === 0)
    return (
      <EmptyState
        icon={<ShoppingBagIcon weight="duotone" className="size-7" />}
        title={cartT('emptyTitle')}
        body={cartT('emptyBody')}
        action={
          <Link href={Routes.shop} className={buttonClasses('primary')}>
            {cartT('browse')}
          </Link>
        }
      />
    );

  const previous = CHECKOUT_STEPS[CHECKOUT_STEPS.indexOf(step) - 1];
  const addresses = customer.data?.addresses ?? [];

  return (
    <div className="flex flex-col gap-8">
      <CheckoutSteps current={step} />
      <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
        <div className="min-w-0">
          {step === 'review' ? (
            <ReviewStep
              form={form}
              lines={lines}
              subtotal={subtotal}
              onPlaced={(order) => void onPlaced(order)}
              goTo={goTo}
            />
          ) : (
            <form
              noValidate
              onSubmit={(event) => void onNext(event)}
              className="flex flex-col gap-6"
            >
              {step === 'contact' ? (
                <ContactStep form={form} signedIn={Boolean(customer.data)} />
              ) : step === 'delivery' ? (
                <DeliveryStep form={form} settings={settings} addresses={addresses} />
              ) : (
                <PaymentStep form={form} settings={settings} />
              )}
              <div className="flex flex-wrap items-center justify-between gap-3">
                {previous ? (
                  <Button
                    variant="ghost"
                    onClick={() => {
                      goTo(previous);
                    }}
                  >
                    <ArrowLeftIcon aria-hidden weight="bold" className="size-5" />
                    {t('back')}
                  </Button>
                ) : (
                  <span />
                )}
                <Button type="submit" size="lg">
                  {t('next')}
                  <ArrowRightIcon aria-hidden weight="bold" className="size-5" />
                </Button>
              </div>
            </form>
          )}
          {step === 'review' && previous ? (
            <Button
              variant="ghost"
              className="mt-4"
              onClick={() => {
                goTo(previous);
              }}
            >
              <ArrowLeftIcon aria-hidden weight="bold" className="size-5" />
              {t('back')}
            </Button>
          ) : null}
        </div>
        <CheckoutSummary lines={lines} subtotal={subtotal} />
      </div>
    </div>
  );
}

function CheckoutSummary({ lines, subtotal }: { lines: readonly CartLine[]; subtotal: number }) {
  const t = useTranslations('checkout');
  const cartT = useTranslations('cartPage');
  const locale = useLocale() as Locale;
  const nameOf = (line: CartLine) => (locale === 'en' && line.nameEn ? line.nameEn : line.nameBn);
  return (
    <aside className="flex flex-col gap-4 rounded-md border border-line bg-surface p-5 lg:sticky lg:top-40">
      <h2 className="text-lg font-semibold">{t('summary')}</h2>
      <ul className="flex flex-col gap-2 text-sm">
        {lines.map((line) => (
          <li key={line.key} className="flex justify-between gap-3">
            <span className="min-w-0">
              {nameOf(line)}
              <span className="block text-ink-muted">
                {line.kind === 'setMenu'
                  ? cartT('persons', { count: line.qty })
                  : [line.variantLabel, `× ${formatQty(line.qty, locale)}`]
                      .filter(Boolean)
                      .join(' · ')}
              </span>
            </span>
            <span className="tabular">{formatTaka(line.unitPricePaisa * line.qty, locale)}</span>
          </li>
        ))}
      </ul>
      <div className="flex items-baseline justify-between gap-4 border-t border-line pt-3">
        <span className="font-semibold">{cartT('subtotal')}</span>
        <span className="font-display text-2xl font-semibold tabular">
          {formatTaka(subtotal, locale)}
        </span>
      </div>
      <p className="rounded-sm bg-tint px-3 py-2 text-sm text-ink-muted">{cartT('deliveryNote')}</p>
      <Link href={Routes.cart} className="text-sm font-semibold text-primary hover:underline">
        {t('review.editCart')}
      </Link>
    </aside>
  );
}

function formatQty(qty: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === 'bn' ? 'bn-BD' : 'en-GB').format(qty);
}
