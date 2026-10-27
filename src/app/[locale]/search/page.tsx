import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { ShopPage } from '@/components/shop/shop-page';
import { staticLocale } from '@/i18n/static-locale';
import { parseFilters } from '@/lib/shop-filters';

interface Props {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const SEARCH_PATH = '/search';

export async function generateMetadata({ params }: Pick<Props, 'params'>): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'search' });
  // Result pages are endless variations of the shop; they stay out of the index.
  return { title: t('title'), robots: { index: false } };
}

export default async function SearchPage({ params, searchParams }: Props) {
  const locale = staticLocale((await params).locale);
  const filters = parseFilters(await searchParams);
  const t = await getTranslations({ locale, namespace: 'search' });
  return (
    <ShopPage
      locale={locale}
      filters={filters}
      pathname={SEARCH_PATH}
      title={filters.q ? t('resultsFor', { q: filters.q }) : t('title')}
      intro={filters.q ? null : t('prompt')}
    />
  );
}
