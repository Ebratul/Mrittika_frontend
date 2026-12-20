'use client';

import { ShoppingBagIcon, TrashIcon } from '@phosphor-icons/react/ssr';
import { useLocale, useTranslations } from 'next-intl';

import { CartSizePicker } from '@/components/cart/cart-size-picker';
import { buttonClasses } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';
import { QuantityStepper } from '@/components/ui/quantity-stepper';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import {
  type CartLine,
  minQtyOf,
  selectHasUnsizedLine,
  selectSubtotalPaisa,
  useCart,
} from '@/lib/cart';
import { formatTaka } from '@/lib/format';
import { Routes } from '@/lib/routes';

const MAX_PERSONS = 500;

/** The cart in a side panel from the header button; the <dialog> underneath traps focus and closes on Escape. */
export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const t = useTranslations('cartPage');
  const locale = useLocale() as Locale;
  const lines = useCart((state) => state.lines);
  const setQty = useCart((state) => state.setQty);
  const removeLine = useCart((state) => state.removeLine);
  const setVariant = useCart((state) => state.setVariant);
  const subtotal = useCart(selectSubtotalPaisa);
  const hasUnsized = useCart(selectHasUnsizedLine);

  const nameOf = (line: CartLine) => (locale === 'en' && line.nameEn ? line.nameEn : line.nameBn);
  const detailOf = (line: CartLine) =>
    line.kind === 'setMenu' ? t('persons', { count: line.qty }) : (line.variantLabel ?? null);

  const footer =
    lines.length > 0 ? (
      <div className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-4">
          <span className="font-semibold">{t('subtotal')}</span>
          <span className="font-display text-2xl font-semibold tabular">
            {formatTaka(subtotal, locale)}
          </span>
        </div>
        <p className="rounded-sm bg-tint px-3 py-2 text-sm text-ink-muted">{t('deliveryNote')}</p>
        {hasUnsized ? (
          <p className="text-sm font-medium text-clay-700">{t('chooseSizeFirst')}</p>
        ) : null}
        <div className="grid grid-cols-2 gap-2">
          <Link href={Routes.cart} onClick={onClose} className={buttonClasses('secondary')}>
            {t('drawer.viewCart')}
          </Link>
          {hasUnsized ? (
            <span
              aria-disabled="true"
              className={buttonClasses('primary') + ' pointer-events-none opacity-50'}
            >
              {t('checkout')}
            </span>
          ) : (
            <Link href={Routes.checkout} onClick={onClose} className={buttonClasses('primary')}>
              {t('checkout')}
            </Link>
          )}
        </div>
      </div>
    ) : undefined;

  return (
    <Drawer open={open} onClose={onClose} title={t('title')} footer={footer}>
      {lines.length === 0 ? (
        <div className="flex flex-col items-start gap-3 py-6">
          <ShoppingBagIcon aria-hidden weight="duotone" className="size-10 text-primary" />
          <p className="text-lg font-semibold">{t('emptyTitle')}</p>
          <p className="text-ink-muted">{t('emptyBody')}</p>
          <Link href={Routes.shop} onClick={onClose} className={buttonClasses('primary')}>
            {t('browse')}
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {lines.map((line) => {
            const detail = detailOf(line);
            return (
              <li key={line.key} className="flex flex-col gap-2 py-3">
                <div className="flex items-start justify-between gap-3">
                  <span className="flex min-w-0 flex-col">
                    <span className="font-semibold">{nameOf(line)}</span>
                    {detail ? <span className="text-sm text-ink-muted">{detail}</span> : null}
                  </span>
                  <span className="font-semibold tabular">
                    {formatTaka(line.unitPricePaisa * line.qty, locale)}
                  </span>
                </div>
                {line.kind === 'product' && line.variants && line.variants.length > 0 ? (
                  <CartSizePicker
                    variants={line.variants}
                    value={line.variantId ?? ''}
                    onChange={(variantId) => {
                      setVariant(line.key, variantId);
                    }}
                  />
                ) : null}
                <div className="flex items-center justify-between gap-3">
                  <QuantityStepper
                    value={line.qty}
                    min={minQtyOf(line)}
                    max={line.kind === 'setMenu' ? MAX_PERSONS : 99}
                    label={nameOf(line)}
                    onChange={(qty) => {
                      setQty(line.key, qty);
                    }}
                  />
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
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Drawer>
  );
}
