'use client';

import { HeartIcon, TrashIcon } from '@phosphor-icons/react/ssr';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';

import { buttonClasses } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { PlaceholderImage } from '@/components/ui/placeholder-image';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { useHydrated } from '@/lib/cart';
import { formatTaka } from '@/lib/format';
import { Routes } from '@/lib/routes';
import { useWishlist } from '@/lib/wishlist';

/** Saved items live in this browser only; signing in and syncing them to the account comes with accounts. */
export function WishlistList() {
  const t = useTranslations('wishlist');
  const shop = useTranslations('shop');
  const locale = useLocale() as Locale;
  const hydrated = useHydrated();
  const items = useWishlist((state) => state.items);
  const remove = useWishlist((state) => state.remove);

  if (!hydrated) return <Skeleton className="h-40" />;
  if (items.length === 0)
    return (
      <EmptyState
        icon={<HeartIcon weight="duotone" className="size-7" />}
        title={t('emptyTitle')}
        body={t('emptyBody')}
        action={
          <Link href={Routes.shop} className={buttonClasses('primary')}>
            {t('browse')}
          </Link>
        }
      />
    );

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => {
        const name = locale === 'en' && item.nameEn ? item.nameEn : item.nameBn;
        return (
          <li
            key={item.productId}
            className="flex gap-4 rounded-md border border-line bg-surface p-3"
          >
            <Link
              href={Routes.product(item.slug)}
              tabIndex={-1}
              aria-hidden
              className="w-28 shrink-0"
            >
              {item.imageUrl ? (
                <div className="relative aspect-[4/3] overflow-hidden rounded-sm">
                  <Image src={item.imageUrl} alt="" fill sizes="112px" className="object-cover" />
                </div>
              ) : (
                <PlaceholderImage className="rounded-sm [&>span]:hidden [&>svg]:size-7" />
              )}
            </Link>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <Link href={Routes.product(item.slug)} className="font-semibold hover:text-primary">
                {name}
              </Link>
              {item.priceFromPaisa !== null ? (
                <span className="text-sm text-ink-muted tabular">
                  {shop('card.from', { price: formatTaka(item.priceFromPaisa, locale) })}
                </span>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  remove(item.productId);
                }}
                className="mt-auto inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-semibold text-danger hover:underline"
              >
                <TrashIcon aria-hidden weight="duotone" className="size-4" />
                {t('remove')}
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
