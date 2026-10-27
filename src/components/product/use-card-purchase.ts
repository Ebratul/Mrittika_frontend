'use client';

import { useState } from 'react';

import { useAddToCart } from '@/components/cart/use-add-to-cart';
import { useRouter } from '@/i18n/navigation';
import type { ProductSummary } from '@/lib/api/catalog';
import { Routes } from '@/lib/routes';

import { displayPaisa, pickVariant } from './variants';

/** A listing card's chosen size and what it costs; the quick view shares it, so both show the same size. */
export function useCardPurchase(product: ProductSummary, initialPersons: number | null) {
  const router = useRouter();
  const addToCart = useAddToCart();
  const [variant, setVariant] = useState(() => pickVariant(product.variants, initialPersons));
  const price = displayPaisa(variant, product.priceFrom);
  // A dala whose size was cleared shows its "from" price but cannot go into the cart until a size is chosen.
  const needsSize = product.variants.length > 0 && variant === null;
  const available = product.stockStatus !== 'OUT_OF_STOCK' && price !== null;
  // The size picked on the card carries over, so the product page opens on it.
  const href = variant
    ? `${Routes.product(product.slug)}?persons=${String(variant.persons)}`
    : Routes.product(product.slug);

  function selectVariant(id: string) {
    setVariant(product.variants.find((option) => option.id === id) ?? null);
  }

  function add(thenCheckout: boolean) {
    if (price === null || needsSize) return;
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

  return { variant, selectVariant, price, needsSize, available, href, add };
}

export type CardPurchase = ReturnType<typeof useCardPurchase>;
