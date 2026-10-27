'use client';

import { useMutation } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';

import { useToast } from '@/components/ui/toast';
import { useRouter } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { resolveReorder } from '@/lib/account/reorder';
import { browserApi } from '@/lib/api/browser';
import { unwrap } from '@/lib/api/errors';
import { useCart } from '@/lib/cart';
import { Routes } from '@/lib/routes';

/** Puts a past order's dishes back in the cart at today's prices and opens the cart. */
export function useReorder() {
  const t = useTranslations('account');
  const locale = useLocale() as Locale;
  const toast = useToast();
  const router = useRouter();
  const addLine = useCart((state) => state.addLine);

  return useMutation({
    mutationFn: async (orderNo: string) => {
      const order = unwrap(
        await browserApi.GET('/api/v1/customers/me/orders/{orderNo}', {
          params: { path: { orderNo }, query: { locale } },
        }),
      );
      return resolveReorder(order.items, locale);
    },
    onSuccess: ({ lines, missing }) => {
      for (const line of lines) addLine(line);
      if (missing > 0) toast(t('reorderMissing', { count: missing }), 'danger');
      if (lines.length > 0) {
        toast(t('reordered', { count: lines.length }));
        router.push(Routes.cart);
      }
    },
    onError: () => {
      toast(t('errors.generic'), 'danger');
    },
  });
}
