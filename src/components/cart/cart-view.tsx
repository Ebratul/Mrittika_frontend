'use client';

import {
  ArrowRightIcon,
  PhoneIcon,
  ShoppingBagIcon,
  TrashIcon,
  WhatsappLogoIcon,
} from '@phosphor-icons/react/ssr';
import { useLocale, useTranslations } from 'next-intl';

import { CartSizePicker } from '@/components/cart/cart-size-picker';
import { buttonClasses } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { QuantityStepper } from '@/components/ui/quantity-stepper';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import {
  type CartLine,
  minQtyOf,
  selectHasUnsizedLine,
  selectSubtotalPaisa,
  useCart,
  useHydrated,
} from '@/lib/cart';
import { telHref, whatsappHref } from '@/lib/contact';
import { formatTaka } from '@/lib/format';
import { Routes } from '@/lib/routes';

const MAX_PERSONS = 500;

/** The cart page: checkout, or the same order sent as a WhatsApp message or a call. */
export function CartView({ phone, whatsapp }: { phone: string | null; whatsapp: string | null }) {
  const t = useTranslations('cartPage');
  const locale = useLocale() as Locale;
  const hydrated = useHydrated();
  const lines = useCart((state) => state.lines);
  const setQty = useCart((state) => state.setQty);
  const removeLine = useCart((state) => state.removeLine);
  const clear = useCart((state) => state.clear);
  const setVariant = useCart((state) => state.setVariant);
  const subtotal = useCart(selectSubtotalPaisa);
  const hasUnsized = useCart(selectHasUnsizedLine);

  if (!hydrated) return <Skeleton className="h-40" />;
  if (lines.length === 0)
    return (
      <EmptyState
        icon={<ShoppingBagIcon weight="duotone" className="size-7" />}
        title={t('emptyTitle')}
        body={t('emptyBody')}
        action={
          <Link href={Routes.shop} className={buttonClasses('primary')}>
            {t('browse')}
          </Link>
        }
      />
    );

  const nameOf = (line: CartLine) => (locale === 'en' && line.nameEn ? line.nameEn : line.nameBn);
  const detailOf = (line: CartLine) =>
    line.kind === 'setMenu' ? t('persons', { count: line.qty }) : (line.variantLabel ?? null);

  const message = [
    t('whatsappIntro'),
    ...lines.map((line) => {
      const detail = detailOf(line);
      const qty = line.kind === 'setMenu' ? '' : ` × ${String(line.qty)}`;
      return `• ${nameOf(line)}${detail ? ` (${detail})` : ''}${qty} — ${formatTaka(line.unitPricePaisa * line.qty, locale)}`;
    }),
    t('whatsappTotal', { total: formatTaka(subtotal, locale) }),
  ].join('\n');

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
      <ul className="flex flex-col divide-y divide-line rounded-md border border-line bg-surface">
        {lines.map((line) => {
          const detail = detailOf(line);
          return (
            <li key={line.key} className="flex flex-wrap items-center gap-4 p-4">
              <div className="flex min-w-0 flex-1 basis-56 flex-col gap-1">
                <Link
                  href={line.kind === 'product' ? Routes.product(line.slug) : Routes.setMenu}
                  className="font-semibold hover:text-primary"
                >
                  {nameOf(line)}
                </Link>
                {line.kind === 'product' && line.variants && line.variants.length > 0 ? (
                  <CartSizePicker
                    variants={line.variants}
                    value={line.variantId ?? ''}
                    onChange={(variantId) => {
                      setVariant(line.key, variantId);
                    }}
                  />
                ) : null}
                {detail ? <span className="text-sm text-ink-muted">{detail}</span> : null}
                <span className="text-sm text-ink-muted tabular">
                  {t(line.kind === 'setMenu' ? 'perPerson' : 'each', {
                    price: formatTaka(line.unitPricePaisa, locale),
                  })}
                </span>
              </div>
              <QuantityStepper
                value={line.qty}
                min={minQtyOf(line)}
                max={line.kind === 'setMenu' ? MAX_PERSONS : 99}
                label={nameOf(line)}
                onChange={(qty) => {
                  setQty(line.key, qty);
                }}
              />
              <span className="w-24 text-right font-semibold tabular">
                {formatTaka(line.unitPricePaisa * line.qty, locale)}
              </span>
              <button
                type="button"
                onClick={() => {
                  removeLine(line.key);
                }}
                aria-label={`${t('remove')}: ${nameOf(line)}`}
                className="inline-flex size-11 items-center justify-center rounded-sm text-danger hover:bg-tint"
              >
                <TrashIcon aria-hidden weight="duotone" className="size-5" />
              </button>
            </li>
          );
        })}
      </ul>

      <aside className="flex flex-col gap-4 rounded-md border border-line bg-surface p-5 lg:sticky lg:top-40">
        <h2 className="text-lg font-semibold">{t('summary')}</h2>
        <div className="flex items-baseline justify-between gap-4">
          <span>{t('subtotal')}</span>
          <span className="font-display text-2xl font-semibold tabular">
            {formatTaka(subtotal, locale)}
          </span>
        </div>
        <p className="rounded-sm bg-tint px-3 py-2 text-sm text-ink-muted">{t('deliveryNote')}</p>
        {hasUnsized ? (
          <p className="text-sm font-medium text-clay-700">{t('chooseSizeFirst')}</p>
        ) : null}
        {hasUnsized ? (
          <span
            aria-disabled="true"
            className={buttonClasses('primary', 'lg') + ' pointer-events-none opacity-50'}
          >
            {t('checkout')}
            <ArrowRightIcon aria-hidden weight="bold" className="size-5" />
          </span>
        ) : (
          <Link href={Routes.checkout} className={buttonClasses('primary', 'lg')}>
            {t('checkout')}
            <ArrowRightIcon aria-hidden weight="bold" className="size-5" />
          </Link>
        )}
        {whatsapp || phone ? <p className="text-sm text-ink-muted">{t('orderOther')}</p> : null}
        {whatsapp ? (
          <a
            href={`${whatsappHref(whatsapp)}?text=${encodeURIComponent(message)}`}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClasses('secondary', 'lg')}
          >
            <WhatsappLogoIcon aria-hidden weight="duotone" className="size-5" />
            {t('orderWhatsapp')}
          </a>
        ) : null}
        {phone ? (
          <a href={telHref(phone)} className={buttonClasses('secondary', 'lg')}>
            <PhoneIcon aria-hidden weight="duotone" className="size-5" />
            {t('orderCall')}
          </a>
        ) : null}
        <button
          type="button"
          onClick={clear}
          className="self-start text-sm font-semibold text-danger hover:underline"
        >
          {t('clear')}
        </button>
      </aside>
    </div>
  );
}
