'use client';

import { HeartIcon } from '@phosphor-icons/react/ssr';
import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';

import { buttonClasses } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { fetchServerWishlist } from '@/lib/account/wishlist-sync';
import { formatTaka, toPaisa } from '@/lib/format';
import { Routes } from '@/lib/routes';

/** The account's saved products; reading them also makes them this device's list. */
export function AccountWishlist() {
  const t = useTranslations('account');
  const shop = useTranslations('shop');
  const locale = useLocale() as Locale;
  const list = useQuery({
    queryKey: ['customer', 'wishlist', locale],
    queryFn: ({ signal }) => fetchServerWishlist(locale, signal),
  });

  if (list.isPending) return <Skeleton className="h-32" />;
  if (list.isError) return <p className="text-danger">{t('errors.generic')}</p>;
  if (list.data.length === 0)
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-ink-muted">{t('wishlistEmpty')}</p>
        <Link href={Routes.shop} className={buttonClasses('secondary')}>
          {t('browse')}
        </Link>
      </div>
    );

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col divide-y divide-line rounded-md border border-line bg-surface">
        {list.data.map((product) => (
          <li key={product.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 p-4">
            <HeartIcon aria-hidden weight="fill" className="size-5 text-primary" />
            <Link
              href={Routes.product(product.slug)}
              className="inline-flex min-h-11 flex-1 items-center font-semibold hover:text-primary"
            >
              {product.name}
            </Link>
            {product.priceFrom ? (
              <span className="text-sm text-ink-muted tabular">
                {shop('card.from', { price: formatTaka(toPaisa(product.priceFrom), locale) })}
              </span>
            ) : null}
          </li>
        ))}
      </ul>
      <Link href={Routes.wishlist} className={buttonClasses('secondary', 'md', 'self-start')}>
        {t('wishlistAll')}
      </Link>
    </div>
  );
}
