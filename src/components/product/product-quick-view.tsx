'use client';

import { ArrowRightIcon, FireIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';

import { Badge } from '@/components/ui/badge';
import { Dialog } from '@/components/ui/dialog';
import { Link } from '@/i18n/navigation';
import type { ProductSummary } from '@/lib/api/catalog';

import { CardActions } from './card-actions';
import { CardPrice } from './card-price';
import { CardSizePicker } from './card-size-picker';
import { ProductImage } from './product-image';
import { StockStatus } from './stock-status';
import type { CardPurchase } from './use-card-purchase';

/**
 * The dish, its sizes and the buttons in a dialog, so a visitor can order without leaving the listing. Mounted
 * only while open, so a page of cards doesn't carry a page of hidden dialogs.
 */
export function ProductQuickView({
  product,
  purchase,
  onClose,
}: {
  product: ProductSummary;
  purchase: CardPurchase;
  onClose: () => void;
}) {
  const t = useTranslations('shop');
  const p = useTranslations('product');
  return (
    <Dialog open onClose={onClose} title={t('card.quickView')} wide>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="group relative overflow-hidden rounded-md">
          <ProductImage
            image={product.image}
            name={product.name}
            sizes="(min-width: 768px) 28rem, 100vw"
            className="bg-gradient-to-br from-rice-100 to-clay-50 md:aspect-square"
          />
          {product.isHot ? (
            <div className="pointer-events-none absolute top-3 left-3">
              <Badge tone="hot">
                <FireIcon aria-hidden weight="duotone" className="size-3.5" />
                {p('hot')}
              </Badge>
            </div>
          ) : null}
        </div>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-sm font-semibold text-clay-700">{product.category.name}</p>
            <h3 className="font-display text-2xl leading-snug font-semibold">{product.name}</h3>
          </div>
          <StockStatus status={product.stockStatus} />
          {product.variants.length > 0 ? (
            <CardSizePicker
              variants={product.variants}
              value={purchase.variant?.id ?? ''}
              onChange={purchase.selectVariant}
            />
          ) : null}
          <div className="border-t border-dashed border-line-strong pt-4">
            <CardPrice product={product} purchase={purchase} />
          </div>
          <CardActions purchase={purchase} layout="split" />
          <Link
            href={purchase.href}
            className="mt-auto inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold text-primary hover:text-primary-hover"
          >
            {t('card.fullDetails')}
            <ArrowRightIcon aria-hidden weight="bold" className="size-4" />
          </Link>
        </div>
      </div>
    </Dialog>
  );
}
