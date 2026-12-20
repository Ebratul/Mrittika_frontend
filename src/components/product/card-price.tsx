'use client';

import { useLocale, useTranslations } from 'next-intl';

import type { Locale } from '@/i18n/routing';
import type { ProductSummary } from '@/lib/api/catalog';
import { cn } from '@/lib/cn';
import { formatTaka, toPaisa } from '@/lib/format';

import { AnimatedPrice } from './animated-price';
import type { CardPurchase } from './use-card-purchase';

/** A dala shows its "from" price, since the size is chosen in the cart; a dish shows its price and old price. */
export function CardPrice({
  product,
  purchase,
  size = 'md',
}: {
  product: ProductSummary;
  purchase: CardPurchase;
  size?: 'sm' | 'md';
}) {
  const t = useTranslations('shop');
  const locale = useLocale() as Locale;
  const { price } = purchase;
  if (price === null) return <p className="text-sm text-ink-muted">{t('card.priceTba')}</p>;
  if (product.variants.length > 0)
    return (
      <p
        className={cn(
          'font-display font-semibold text-primary tabular',
          size === 'sm' ? 'text-lg' : 'text-xl',
        )}
      >
        {t('card.from', { price: formatTaka(price, locale) })}
      </p>
    );
  return (
    <p className="flex flex-wrap items-baseline gap-x-2">
      <AnimatedPrice
        paisa={price}
        className={cn(
          'font-display font-semibold text-primary',
          size === 'sm' ? 'text-xl' : 'text-2xl',
        )}
      />
      {product.compareAtPrice !== null && toPaisa(product.compareAtPrice) > price ? (
        <del className="text-sm text-ink-muted tabular">
          {formatTaka(toPaisa(product.compareAtPrice), locale)}
        </del>
      ) : null}
    </p>
  );
}
