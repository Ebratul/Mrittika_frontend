'use client';

import { HeartIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';

import { useHydrated } from '@/lib/cart';
import { cn } from '@/lib/cn';
import { useWishlist, type WishlistItem } from '@/lib/wishlist';

export function WishlistButton({ item, className }: { item: WishlistItem; className?: string }) {
  const t = useTranslations('wishlist');
  const hydrated = useHydrated();
  const saved = useWishlist((state) => state.items.some((s) => s.productId === item.productId));
  const toggle = useWishlist((state) => state.toggle);
  const on = hydrated && saved;
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={t('save')}
      title={on ? t('saved') : t('save')}
      onClick={() => {
        toggle(item);
      }}
      className={cn(
        'inline-flex size-11 items-center justify-center rounded-md bg-surface/90 text-ink ring-1 ring-line transition-colors duration-200 ease-calm hover:text-primary',
        on && 'text-primary',
        className,
      )}
    >
      <HeartIcon aria-hidden weight={on ? 'fill' : 'duotone'} className="size-6" />
    </button>
  );
}
