'use client';

import { FireIcon, MagnifyingGlassPlusIcon, ShoppingBagIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import type { ProductSummary } from '@/lib/api/catalog';
import { cn } from '@/lib/cn';
import { toPaisa } from '@/lib/format';
import type { View } from '@/lib/shop-filters';

import { CardActions } from './card-actions';
import { CardPrice } from './card-price';
import { CardSizePicker } from './card-size-picker';
import { ProductImage } from './product-image';
import { ProductQuickView } from './product-quick-view';
import { StockStatus } from './stock-status';
import { useCardPurchase } from './use-card-purchase';
import { WishlistButton } from './wishlist-button';

interface ProductCardProps {
  product: ProductSummary;
  view?: View;
  /** The party size the listing is filtered to; a dala card opens on that size. */
  initialPersons?: number | null;
  /** The first cards of a listing are its largest paint; their photos load eagerly. */
  priority?: boolean;
}

const IMAGE_SIZES: Record<View, string> = {
  grid: '(min-width: 1280px) 22rem, (min-width: 440px) 50vw, 100vw',
  compact: '(min-width: 1280px) 16rem, (min-width: 768px) 33vw, 50vw',
  list: '(min-width: 768px) 18rem, (min-width: 640px) 15rem, 100vw',
};

const corner =
  'inline-flex size-11 items-center justify-center rounded-md bg-surface/90 text-ink shadow-sm ring-1 ring-line backdrop-blur-sm';

export function ProductCard({
  product,
  view = 'grid',
  initialPersons = null,
  priority = false,
}: ProductCardProps) {
  const t = useTranslations('shop');
  const p = useTranslations('product');
  const purchase = useCardPurchase(product, initialPersons);
  const [quickView, setQuickView] = useState(false);
  const list = view === 'list';
  const compact = view === 'compact';
  // Six sizes don't fit a quarter-width card; there the size is picked in the quick view.
  const pickSizeInDialog = compact && product.variants.length > 0;

  return (
    <article
      className={cn(
        // w-full: the grid cell is a flex row, and without it each card shrinks to its own content.
        'group relative flex w-full overflow-hidden rounded-md border border-line bg-surface shadow-[0_4px_14px_-10px_rgb(46_33_26/0.3)]',
        'transition-[border-color,box-shadow,translate] duration-300 ease-calm hover:-translate-y-1 hover:border-clay-200 hover:shadow-[0_18px_36px_-20px_rgb(90_44_27/0.45)]',
        list ? 'flex-col sm:flex-row' : 'flex-col',
      )}
    >
      <div className={cn('relative overflow-hidden', list && 'sm:w-60 sm:shrink-0 md:w-72')}>
        <Link href={purchase.href} tabIndex={-1} aria-hidden className="block h-full">
          <ProductImage
            image={product.image}
            name={product.name}
            priority={priority}
            sizes={IMAGE_SIZES[view]}
            className={cn(
              'bg-gradient-to-br from-rice-100 to-clay-50',
              list && 'sm:aspect-auto sm:h-full sm:min-h-60',
              product.stockStatus === 'OUT_OF_STOCK' && 'opacity-75 saturate-50',
            )}
          />
        </Link>
        {view === 'grid' ? (
          <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-surface/90 px-3 py-1 text-xs font-semibold text-clay-700 shadow-sm ring-1 ring-line backdrop-blur-sm">
            {product.category.name}
          </span>
        ) : null}
        {product.isHot ? (
          <div
            className={cn(
              'pointer-events-none absolute',
              compact ? 'top-2 left-2' : 'top-3 left-3',
            )}
          >
            <Badge tone="hot">
              <FireIcon aria-hidden weight="duotone" className="size-3.5" />
              {p('hot')}
            </Badge>
          </div>
        ) : null}
        <div
          className={cn(
            'absolute flex flex-col gap-2',
            compact ? 'top-2 right-2' : 'top-3 right-3',
          )}
        >
          <WishlistButton
            className="shadow-sm backdrop-blur-sm"
            item={{
              productId: product.id,
              slug: product.slug,
              nameBn: product.nameBn,
              nameEn: product.nameEn,
              imageUrl: product.image?.url ?? null,
              priceFromPaisa: product.priceFrom === null ? null : toPaisa(product.priceFrom),
            }}
          />
          {/* Tucked away until the card is hovered or focused where there is a mouse; always there on touch. */}
          <button
            type="button"
            aria-label={t('card.quickView')}
            title={t('card.quickView')}
            aria-haspopup="dialog"
            onClick={() => {
              setQuickView(true);
            }}
            className={cn(
              corner,
              'transition-[opacity,translate,color] duration-300 ease-calm hover:text-primary',
              'pointer-fine:translate-x-3 pointer-fine:opacity-0 pointer-fine:group-focus-within:translate-x-0 pointer-fine:group-focus-within:opacity-100 pointer-fine:group-hover:translate-x-0 pointer-fine:group-hover:opacity-100',
            )}
          >
            <MagnifyingGlassPlusIcon aria-hidden weight="duotone" className="size-6" />
          </button>
        </div>
      </div>

      <div
        className={cn(
          'flex flex-1 flex-col',
          compact ? 'gap-3 p-3 sm:p-4' : 'gap-4 p-5',
          list && 'md:p-6',
        )}
      >
        <div className="flex flex-col gap-1.5">
          {list ? (
            <p className="text-sm font-semibold text-clay-700">{product.category.name}</p>
          ) : null}
          <h3
            className={cn(
              'line-clamp-2 font-display leading-snug font-semibold',
              compact ? 'text-base' : list ? 'text-xl' : 'text-lg',
            )}
          >
            <Link href={purchase.href} className="transition-colors hover:text-primary">
              {product.name}
            </Link>
          </h3>
          <StockStatus status={product.stockStatus} className={cn(compact && 'text-xs')} />
        </div>

        {product.variants.length > 0 && !pickSizeInDialog ? (
          <CardSizePicker
            variants={product.variants}
            value={purchase.variant?.id ?? ''}
            onChange={purchase.selectVariant}
          />
        ) : null}

        <div
          className={cn(
            'mt-auto border-t border-dashed border-line-strong',
            compact ? 'pt-3' : 'pt-4',
          )}
        >
          <CardPrice product={product} purchase={purchase} size={compact ? 'sm' : 'md'} />
        </div>

        {pickSizeInDialog && purchase.available ? (
          <Button
            aria-haspopup="dialog"
            onClick={() => {
              setQuickView(true);
            }}
          >
            <ShoppingBagIcon aria-hidden weight="duotone" className="hidden size-4.5 sm:block" />
            {t('card.chooseSize')}
          </Button>
        ) : (
          <CardActions purchase={purchase} layout={compact ? 'stack' : list ? 'inline' : 'split'} />
        )}
      </div>

      {quickView ? (
        <ProductQuickView
          product={product}
          purchase={purchase}
          onClose={() => {
            setQuickView(false);
          }}
        />
      ) : null}
    </article>
  );
}
