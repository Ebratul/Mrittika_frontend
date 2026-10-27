'use client';

import { HeartIcon, ShoppingBagIcon } from '@phosphor-icons/react/ssr';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { selectCount, selectSubtotalPaisa, useCart, useHydrated } from '@/lib/cart';
import { cn } from '@/lib/cn';
import { formatTaka } from '@/lib/format';
import { Routes } from '@/lib/routes';
import { useWishlist } from '@/lib/wishlist';

import { CartDrawer } from './cart-drawer';

const badge =
  'absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-xs font-bold text-on-accent tabular ring-2 ring-page';

/**
 * The cart button with its count, and the running total beside it on wide screens. A plain click opens the
 * drawer; the link still goes to /cart for a new tab or before the script loads.
 */
export function CartLink({ className }: { className?: string }) {
  const t = useTranslations('header');
  const format = useFormatter();
  const locale = useLocale() as Locale;
  const hydrated = useHydrated();
  const count = useCart(selectCount);
  const subtotal = useCart(selectSubtotalPaisa);
  const shown = hydrated ? count : 0;
  const [open, setOpen] = useState(false);
  return (
    <>
      <Link
        href={Routes.cart}
        aria-haspopup="dialog"
        onClick={(event) => {
          if (
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey
          )
            return;
          event.preventDefault();
          setOpen(true);
        }}
        className={cn(className, shown > 0 && 'lg:w-auto lg:gap-2 lg:px-3')}
      >
        {/* Text rather than aria-label, so the visible total stays part of the link's name (WCAG 2.5.3). */}
        <span className="sr-only">{t('cart', { count: shown })}</span>
        <span className="relative">
          <ShoppingBagIcon aria-hidden weight="duotone" className="size-6" />
          {shown > 0 ? (
            <span aria-hidden className={badge}>
              {format.number(shown)}
            </span>
          ) : null}
        </span>
        {shown > 0 ? (
          <span className="hidden text-sm font-semibold tabular lg:inline">
            {formatTaka(subtotal, locale)}
          </span>
        ) : null}
      </Link>
      <CartDrawer
        open={open}
        onClose={() => {
          setOpen(false);
        }}
      />
    </>
  );
}

export function WishlistLink({ className }: { className?: string }) {
  const t = useTranslations('header');
  const format = useFormatter();
  const hydrated = useHydrated();
  const count = useWishlist((state) => state.items.length);
  const shown = hydrated ? count : 0;
  return (
    <Link href={Routes.wishlist} aria-label={t('wishlist', { count: shown })} className={className}>
      <span className="relative">
        <HeartIcon aria-hidden weight="duotone" className="size-6" />
        {shown > 0 ? (
          <span aria-hidden className={badge}>
            {format.number(shown)}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
