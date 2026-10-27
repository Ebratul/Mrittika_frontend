import type { ReactNode } from 'react';

import { ProductCard } from '@/components/product/product-card';
import type { ProductSummary } from '@/lib/api/catalog';
import { cn } from '@/lib/cn';
import type { View } from '@/lib/shop-filters';

// One row on the widest grid: the photos the visitor sees first.
const EAGER_IMAGES: Record<View, number> = { grid: 3, compact: 4, list: 2 };

const COLUMNS: Record<View, string> = {
  grid: 'grid-cols-1 gap-5 min-[440px]:grid-cols-2 lg:gap-6 xl:grid-cols-3',
  compact: 'grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4',
  list: 'grid-cols-1 gap-5 lg:gap-6',
};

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
const COMPACT_SPAN_AT_TWO: Record<number, string> = { 1: 'col-span-1', 2: 'col-span-2' };
const COMPACT_SPAN_AT_THREE: Record<number, string> = {
  1: 'md:col-span-1',
  2: 'md:col-span-2',
  3: 'md:col-span-3',
};
const COMPACT_SPAN_AT_FOUR: Record<number, string> = {
  1: 'xl:col-span-1',
  2: 'xl:col-span-2',
  3: 'xl:col-span-3',
  4: 'xl:col-span-4',
};

/** The classes that stretch the trailing tile over the empty end of the last row, at every column count. */
function trailingSpan(view: View, count: number): string | false {
  if (view === 'grid') return cn(SPAN_AT_TWO[2 - (count % 2)], SPAN_AT_THREE[3 - (count % 3)]);
  if (view === 'compact')
    return cn(
      COMPACT_SPAN_AT_TWO[2 - (count % 2)],
      COMPACT_SPAN_AT_THREE[3 - (count % 3)],
      COMPACT_SPAN_AT_FOUR[4 - (count % 4)],
    );
  return false;
}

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
  /** A last tile that stretches over whatever the final row leaves empty, at every column count. */
  trailing?: ReactNode;
}) {
  return (
    <ul className={cn('grid', COLUMNS[view], className)}>
      {products.map((product, index) => (
        <li key={product.id} className="flex">
          {/* Keyed by the size filter too, so a new filter opens each dala card on the new size. */}
          <ProductCard
            key={`${product.id}-${String(persons)}`}
            product={product}
            view={view}
            initialPersons={persons}
            priority={index < EAGER_IMAGES[view]}
          />
        </li>
      ))}
      {trailing ? (
        <li className={cn('flex', trailingSpan(view, products.length))}>{trailing}</li>
      ) : null}
    </ul>
  );
}
