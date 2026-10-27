import { ProductCard } from '@/components/product/product-card';
import type { ProductSummary } from '@/lib/api/catalog';
import { cn } from '@/lib/cn';
import type { View } from '@/lib/shop-filters';

// One row on the widest grid: the photos the visitor sees first.
const EAGER_IMAGES = 3;

export function ProductGrid({
  products,
  view = 'grid',
  persons = null,
  className,
}: {
  products: readonly ProductSummary[];
  view?: View;
  persons?: number | null;
  className?: string;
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
    </ul>
  );
}
