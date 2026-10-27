'use client';

import { FireIcon, ShoppingBagIcon } from '@phosphor-icons/react/ssr';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { useId, useState } from 'react';

import { useAddToCart } from '@/components/cart/use-add-to-cart';
import { Badge } from '@/components/ui/badge';
import { Button, buttonClasses } from '@/components/ui/button';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Link, useRouter } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import type { ProductSummary } from '@/lib/api/catalog';
import { cn } from '@/lib/cn';
import { formatTaka, toPaisa } from '@/lib/format';
import { Routes } from '@/lib/routes';
import type { View } from '@/lib/shop-filters';

import { AnimatedPrice } from './animated-price';
import { ProductImage } from './product-image';
import { displayPaisa, perPersonPaisa, pickVariant } from './variants';
import { WishlistButton } from './wishlist-button';

interface ProductCardProps {
  product: ProductSummary;
  view?: View;
  /** The party size the listing is filtered to; a dala card opens on that size. */
  initialPersons?: number | null;
  /** The first cards of a listing are its largest paint; their photos load eagerly. */
  priority?: boolean;
}

export function ProductCard({
  product,
  view = 'grid',
  initialPersons = null,
  priority = false,
}: ProductCardProps) {
  const t = useTranslations('shop');
  const p = useTranslations('product');
  const format = useFormatter();
  const locale = useLocale() as Locale;
  const router = useRouter();
  const addToCart = useAddToCart();
  const radioName = useId();
  const [variant, setVariant] = useState(() => pickVariant(product.variants, initialPersons));
  const price = displayPaisa(variant, product.priceFrom);
  const available = product.stockStatus !== 'OUT_OF_STOCK' && price !== null;
  // The size picked on the card carries over, so the product page opens on it.
  const href = variant
    ? `${Routes.product(product.slug)}?persons=${String(variant.persons)}`
    : Routes.product(product.slug);
  const list = view === 'list';

  function add(thenCheckout: boolean) {
    if (price === null) return;
    addToCart(
      {
        kind: 'product',
        productId: product.id,
        variantId: variant?.id ?? null,
        variantLabel: variant?.label ?? null,
        slug: product.slug,
        nameBn: product.nameBn,
        nameEn: product.nameEn,
        unitPricePaisa: price,
        qty: 1,
      },
      variant ? `${product.name} (${variant.label})` : product.name,
    );
    if (thenCheckout) router.push(Routes.cart);
  }

  return (
    <article
      className={cn(
        // w-full: the grid cell is a flex row, and without it each card shrinks to its own content.
        'group relative flex w-full overflow-hidden rounded-md border border-line bg-surface shadow-[0_4px_14px_-10px_rgb(46_33_26/0.3)]',
        'transition-[border-color,box-shadow,translate] duration-300 ease-calm hover:-translate-y-1 hover:border-clay-200 hover:shadow-[0_18px_36px_-20px_rgb(90_44_27/0.45)]',
        list ? 'flex-col sm:flex-row' : 'flex-col',
      )}
    >
      <div className={cn('relative overflow-hidden', list && 'sm:w-64 sm:shrink-0')}>
        <Link href={href} tabIndex={-1} aria-hidden>
          <ProductImage
            image={product.image}
            name={product.name}
            priority={priority}
            sizes={list ? '(min-width: 640px) 256px, 100vw' : '(min-width: 1024px) 30vw, 50vw'}
            className="bg-gradient-to-br from-rice-100 to-clay-50"
          />
        </Link>
        <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-surface/90 px-3 py-1 text-xs font-semibold text-clay-700 shadow-sm ring-1 ring-line backdrop-blur-sm">
          {product.category.name}
        </span>
        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-1">
          {product.isHot ? (
            <Badge tone="hot">
              <FireIcon aria-hidden weight="duotone" className="size-3.5" />
              {p('hot')}
            </Badge>
          ) : null}
          {product.stockStatus === 'OUT_OF_STOCK' ? (
            <Badge tone="danger">{p('outOfStock')}</Badge>
          ) : null}
          {product.stockStatus === 'PREORDER' ? <Badge>{t('card.preorder')}</Badge> : null}
        </div>
        <WishlistButton
          className="absolute top-3 right-3"
          item={{
            productId: product.id,
            slug: product.slug,
            nameBn: product.nameBn,
            nameEn: product.nameEn,
            imageUrl: product.image?.url ?? null,
            priceFromPaisa: product.priceFrom === null ? null : toPaisa(product.priceFrom),
          }}
        />
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <h3 className="line-clamp-2 font-display text-lg leading-snug font-semibold">
          <Link href={href} className="transition-colors hover:text-primary">
            {product.name}
          </Link>
        </h3>

        {product.variants.length > 0 ? (
          <SegmentedControl
            legend={p('personsLabel')}
            name={radioName}
            options={product.variants.map((option) => ({
              value: option.id,
              label: format.number(option.persons),
            }))}
            value={variant?.id ?? ''}
            onChange={(id) => {
              setVariant(product.variants.find((option) => option.id === id) ?? null);
            }}
            className="[&_legend]:mb-1.5 [&_legend]:text-xs [&_legend]:text-ink-muted [&>div]:rounded-md [&>div]:bg-rice-50 [&_label]:min-h-10 [&_label]:min-w-9 [&_label]:px-1.5 [&_label]:text-sm"
          />
        ) : product.stockStatus === 'IN_STOCK' ? (
          <p className="flex items-center gap-2 text-sm font-medium text-leaf-700">
            <span aria-hidden className="relative flex size-2.5">
              <span className="absolute inset-0 animate-ping rounded-full bg-leaf-400 opacity-60" />
              <span className="relative size-2.5 rounded-full bg-leaf-500" />
            </span>
            {p('inStock')}
          </p>
        ) : null}

        <div className="mt-auto flex flex-col gap-0.5 border-t border-dashed border-line-strong pt-4">
          {price === null ? (
            <p className="text-sm text-ink-muted">{t('card.priceTba')}</p>
          ) : (
            <p className="flex items-baseline gap-2">
              <AnimatedPrice
                paisa={price}
                className="font-display text-2xl font-semibold text-primary"
              />
              {product.compareAtPrice !== null && toPaisa(product.compareAtPrice) > price ? (
                <del className="text-sm text-ink-muted tabular">
                  {formatTaka(toPaisa(product.compareAtPrice), locale)}
                </del>
              ) : null}
            </p>
          )}
          {variant ? (
            <p className="text-xs text-ink-muted">
              {t('card.perPerson', { price: formatTaka(perPersonPaisa(variant), locale) })}
            </p>
          ) : null}
        </div>

        {available ? (
          <div
            className={cn(
              'grid gap-2',
              list ? 'sm:grid-cols-[auto_auto] sm:justify-start' : 'grid-cols-1 xl:grid-cols-2',
            )}
          >
            <Button
              onClick={() => {
                add(false);
              }}
            >
              <ShoppingBagIcon aria-hidden weight="duotone" className="size-4.5" />
              {p('addToCart')}
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                add(true);
              }}
            >
              {t('card.buyNow')}
            </Button>
          </div>
        ) : (
          <Link href={href} className={buttonClasses('secondary')}>
            {t('card.details')}
          </Link>
        )}
      </div>
    </article>
  );
}
