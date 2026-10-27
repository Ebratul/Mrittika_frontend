import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { ShopPage } from '@/components/shop/shop-page';
import { staticLocale } from '@/i18n/static-locale';
import { Routes } from '@/lib/routes';
import { parseFilters } from '@/lib/shop-filters';

interface Props {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ params }: Pick<Props, 'params'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'shop' });
  return { title: t('title'), description: t('metaDescription') };
}

export default async function Shop({ params, searchParams }: Props) {
  const locale = staticLocale((await params).locale);
  const filters = parseFilters(await searchParams);
  const t = await getTranslations({ locale, namespace: 'shop' });
  return (
    <ShopPage
      locale={locale}
      filters={filters}
      pathname={Routes.shop}
      title={filters.q ? t('searchTitle', { q: filters.q }) : t('title')}
      intro={filters.q ? null : t('intro')}
    />
  );
}
