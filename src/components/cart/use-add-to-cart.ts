'use client';

import { useTranslations } from 'next-intl';
import { useCallback } from 'react';

import { useToast } from '@/components/ui/toast';
import { track } from '@/lib/analytics';
import { type CartLineInput, useCart } from '@/lib/cart';

/** Adds a line and says so with a toast; the header's cart opens the drawer with the full list. */
export function useAddToCart() {
  const addLine = useCart((state) => state.addLine);
  const toast = useToast();
  const t = useTranslations('cart');
  return useCallback(
    (line: CartLineInput, displayName: string) => {
      addLine(line);
      track('add_to_cart', {
        itemId: line.kind === 'product' ? line.productId : line.setMenuId,
        variantId: line.kind === 'product' ? (line.variantId ?? null) : null,
        qty: line.qty,
        pricePaisa: line.unitPricePaisa,
      });
      toast(t('added', { name: displayName }));
    },
    [addLine, toast, t],
  );
}
