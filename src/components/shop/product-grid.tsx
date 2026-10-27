import type { ReactNode } from 'react';

import { ProductCard } from '@/components/product/product-card';
import type { ProductSummary } from '@/lib/api/catalog';
import { cn } from '@/lib/cn';
import type { View } from '@/lib/shop-filters';

// One row on the widest grid: the photos the visitor sees first.
const EAGER_IMAGES = 3;

// Whole class names, so Tailwind finds them; indexed by the number of columns the tile spans.
const SPAN_AT_TWO: Record<number, string> = {
  1: 'min-[440px]:col-span-1',
  2: 'min-[440px]:col-span-2',
};
const SPAN_AT_THREE: Record<number, string> = {
  1: 'xl:col-span-1',
  2: 'xl:col-span-2',
  3: 'xl:col-span-3',
};

export function ProductGrid({
  products,
  view = 'grid',
  persons = null,
  className,
  trailing,
}: {
  products: readonly ProductSummary[];
  view?: View;
  persons?: number | null;
  className?: string;
  /** A last tile that stretches over whatever the final row leaves empty, at two and at three columns. */
  trailing?: ReactNode;
}) {
  return (
    <ul
      className={cn(
        'grid gap-5 lg:gap-6',
        view === 'list' ? 'grid-cols-1' : 'grid-cols-1 min-[440px]:grid-cols-2 xl:grid-cols-3',
        className,
      )}
    >
      {products.map((product, index) => (
        <li key={product.id} className="flex">
          {/* Keyed by the size filter too, so a new filter opens each dala card on the new size. */}
          <ProductCard
            key={`${product.id}-${String(persons)}`}
            product={product}
            view={view}
            initialPersons={persons}
            priority={index < EAGER_IMAGES}
          />
        </li>
      ))}
      {trailing ? (
        <li
          className={cn(
            'flex',
            view === 'grid' &&
              cn(SPAN_AT_TWO[2 - (products.length % 2)], SPAN_AT_THREE[3 - (products.length % 3)]),
          )}
        >
          {trailing}
        </li>
      ) : null}
    </ul>
  );
}
