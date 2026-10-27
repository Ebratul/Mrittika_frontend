import { useTranslations } from 'next-intl';

import type { ProductSummary } from '@/lib/api/content';
import { Routes } from '@/lib/routes';

import { FeaturedTile } from './featured-tile';
import { SectionHeading } from './section-heading';

export function FeaturedStrip({ products }: { products: readonly ProductSummary[] }) {
  const t = useTranslations('home.featured');
  if (products.length === 0) return null;
  return (
    <section aria-labelledby="featured-title" className="bg-tint">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <SectionHeading
          id="featured-title"
          title={t('title')}
          body={t('body')}
          action={{ href: Routes.shop, label: t('shop') }}
        />
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {products.slice(0, 8).map((product) => (
            <li key={product.id}>
              <FeaturedTile product={product} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
