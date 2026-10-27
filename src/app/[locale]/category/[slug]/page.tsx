import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

import { ownPageFor } from '@/components/shop/category-href';
import { ShopPage } from '@/components/shop/shop-page';
import { redirect } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { staticLocale } from '@/i18n/static-locale';
import { getCategories } from '@/lib/api/public';
import { Routes } from '@/lib/routes';
import { parseFilters } from '@/lib/shop-filters';

interface Props {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const DALA = 'dala';

async function findCategory(locale: Locale, slug: string) {
  const categories = await getCategories(locale);
  return categories.find((category) => category.slug === slug) ?? null;
}

export async function generateMetadata({ params }: Pick<Props, 'params'>): Promise<Metadata> {
  const { locale, slug } = await params;
  const category = await findCategory(staticLocale(locale), slug);
  if (!category) return {};
  const t = await getTranslations({ locale, namespace: 'shop' });
  return { title: category.name, description: t('categoryDescription', { name: category.name }) };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { locale: segment, slug } = await params;
  const locale = staticLocale(segment);
  const ownPage = ownPageFor(slug);
  if (ownPage) redirect({ href: ownPage, locale });
  const category = await findCategory(locale, slug);
  if (!category) notFound();
  const t = await getTranslations({ locale, namespace: 'shop' });
  const isDala = category.slug === DALA;
  return (
    <ShopPage
      locale={locale}
      filters={parseFilters(await searchParams)}
      pathname={Routes.category(category.slug)}
      title={category.name}
      intro={isDala ? t('dalaIntro') : null}
      category={{ slug: category.slug, name: category.name, isDala }}
    />
  );
}
