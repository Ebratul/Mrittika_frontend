'use client';

import { useTranslations } from 'next-intl';
import { useCallback } from 'react';

import { useToast } from '@/components/ui/toast';
import { type CartLineInput, useCart } from '@/lib/cart';

/** Adds a line and says so; the toast is the feedback until the full cart drawer arrives. */
export function useAddToCart() {
  const addLine = useCart((state) => state.addLine);
  const toast = useToast();
  const t = useTranslations('cart');
  return useCallback(
    (line: CartLineInput, displayName: string) => {
      addLine(line);
      toast(t('added', { name: displayName }));
    },
    [addLine, toast, t],
  );
}
