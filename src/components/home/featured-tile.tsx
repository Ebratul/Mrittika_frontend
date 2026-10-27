import { FireIcon } from '@phosphor-icons/react/ssr';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';

import { Badge } from '@/components/ui/badge';
import { PlaceholderImage } from '@/components/ui/placeholder-image';
import { PriceText } from '@/components/ui/price-text';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import type { ProductSummary } from '@/lib/api/content';
import { formatTaka, toPaisa } from '@/lib/format';
import { Routes } from '@/lib/routes';

/** A small link to a product page; ordering happens there (the shop's product card replaces it later). */
export function FeaturedTile({ product }: { product: ProductSummary }) {
  const t = useTranslations('home.featured');
  const productT = useTranslations('product');
  const locale = useLocale() as Locale;
  const startsAt = product.variants.length > 1;
  return (
    <Link
      href={Routes.product(product.slug)}
      className="group flex items-center gap-4 rounded-md border border-line bg-surface p-3 transition-colors duration-200 ease-calm hover:border-primary"
    >
      <div className="size-20 shrink-0 overflow-hidden rounded-sm sm:size-24">
        {product.image ? (
          <Image
            src={product.image.url}
            width={400}
            height={400}
            alt=""
            sizes="96px"
            className="size-full object-cover transition-transform duration-300 ease-calm group-hover:scale-105"
          />
        ) : (
          <PlaceholderImage className="size-full gap-0 rounded-sm text-[0] [&_svg]:size-7" />
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-1">
        {product.isHot ? (
          <span>
            <Badge tone="hot">
              <FireIcon aria-hidden weight="duotone" className="size-3.5" />
              {productT('hot')}
            </Badge>
          </span>
        ) : null}
        <h3 className="text-lg leading-snug font-semibold text-ink group-hover:text-primary">
          {product.name}
        </h3>
        {product.priceFrom === null ? null : startsAt ? (
          <p className="font-semibold text-primary tabular">
            {t('from', { price: formatTaka(toPaisa(product.priceFrom), locale) })}
          </p>
        ) : (
          <PriceText paisa={toPaisa(product.priceFrom)} />
        )}
      </div>
    </Link>
  );
}
