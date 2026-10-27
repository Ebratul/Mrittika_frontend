import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { staticLocale } from '@/i18n/static-locale';

/** generateMetadata for the order-operation pages: the title from adminOrders.titles, never indexed. */
export function ordersMetadata(key: string) {
  return async ({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> => {
    const locale = staticLocale((await params).locale);
    const t = await getTranslations({ locale, namespace: 'adminOrders.titles' });
    return { title: t(key), robots: { index: false, follow: false } };
  };
}
