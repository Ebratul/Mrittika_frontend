'use client';

import { ShoppingBagIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

import { Button, buttonClasses } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';

import type { CardPurchase } from './use-card-purchase';

/** Add to cart and buy now, or a way to the details when the dish can't be ordered right now. */
export function CardActions({
  purchase,
  layout,
}: {
  purchase: CardPurchase;
  /** stack: one button per row; split: side by side once there is room; inline: sized to their labels. */
  layout: 'stack' | 'split' | 'inline';
}) {
  const t = useTranslations('shop');
  const p = useTranslations('product');
  const hintId = useId();
  if (!purchase.available)
    return (
      <Link href={purchase.href} className={buttonClasses('secondary')}>
        {t('card.details')}
      </Link>
    );
  return (
    <div
      className={cn(
        'grid gap-2',
        layout === 'split' && 'grid-cols-1 xl:grid-cols-2',
        layout === 'inline' && 'sm:grid-cols-[auto_auto] sm:justify-start',
      )}
    >
      {purchase.needsSize ? (
        <p id={hintId} className="text-sm font-medium text-clay-700 sm:col-span-full">
          {t('card.chooseSize')}
        </p>
      ) : null}
      <Button
        className={cn(layout === 'inline' && 'sm:px-6')}
        disabled={purchase.needsSize}
        aria-describedby={purchase.needsSize ? hintId : undefined}
        onClick={() => {
          purchase.add(false);
        }}
      >
        <ShoppingBagIcon aria-hidden weight="duotone" className="size-4.5" />
        {p('addToCart')}
      </Button>
      <Button
        variant="secondary"
        className={cn(layout === 'inline' && 'sm:px-6')}
        disabled={purchase.needsSize}
        aria-describedby={purchase.needsSize ? hintId : undefined}
        onClick={() => {
          purchase.add(true);
        }}
      >
        {t('card.buyNow')}
      </Button>
    </div>
  );
}
