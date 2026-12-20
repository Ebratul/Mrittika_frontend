'use client';

import { useAddToCart } from '@/components/cart/use-add-to-cart';
import { useRouter } from '@/i18n/navigation';
import type { ProductSummary } from '@/lib/api/catalog';
import { toPaisa } from '@/lib/format';
import { Routes } from '@/lib/routes';

/**
 * A listing card's purchase. The card has no size: a dala goes into the cart at its "from" price, and the cart
 * is where its size (how many people) is chosen.
 */
export function useCardPurchase(product: ProductSummary) {
  const router = useRouter();
  const addToCart = useAddToCart();
  const price = product.priceFrom === null ? null : toPaisa(product.priceFrom);
  const available = product.stockStatus !== 'OUT_OF_STOCK' && price !== null;
  const href = Routes.product(product.slug);

  function add(thenCheckout: boolean) {
    if (price === null) return;
    addToCart(
      {
        kind: 'product',
        productId: product.id,
        variantId: null,
        variantLabel: null,
        variants: product.variants.map((variant) => ({
          id: variant.id,
          label: variant.label,
          persons: variant.persons,
          pricePaisa: toPaisa(variant.price),
        })),
        slug: product.slug,
        nameBn: product.nameBn,
        nameEn: product.nameEn,
        unitPricePaisa: price,
        qty: 1,
      },
      product.name,
    );
    if (thenCheckout) router.push(Routes.cart);
  }

  return { price, available, href, add };
}

export type CardPurchase = ReturnType<typeof useCardPurchase>;
