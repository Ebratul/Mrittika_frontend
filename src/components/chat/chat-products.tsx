import Image from 'next/image';

import { PriceText } from '@/components/ui/price-text';
import { Link } from '@/i18n/navigation';
import type { ChatProduct } from '@/lib/chat';
import { toPaisa } from '@/lib/format';
import { Routes } from '@/lib/routes';

/** The dishes a reply names, one tap from ordering. */
export function ChatProducts({ products }: { products: ChatProduct[] }) {
  if (products.length === 0) return null;
  return (
    <ul className="flex flex-col gap-2">
      {products.map((product) => (
        <li key={product.slug}>
          <Link
            href={Routes.product(product.slug)}
            className="flex items-center gap-3 rounded-sm border border-line bg-surface p-2 transition-colors hover:border-primary"
          >
            {product.imageUrl ? (
              <Image
                src={product.imageUrl}
                alt=""
                width={48}
                height={48}
                className="size-12 shrink-0 rounded-sm object-cover"
              />
            ) : null}
            <span className="min-w-0 flex-1 text-sm font-medium text-ink">{product.name}</span>
            {product.price ? <PriceText paisa={toPaisa(product.price)} /> : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}
