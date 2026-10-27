import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { AboutContent } from '@/components/pages/about-content';
import { JsonLd } from '@/components/pages/json-ld';
import { PageHeader } from '@/components/pages/page-header';
import { staticLocale } from '@/i18n/static-locale';
import {
  getContentPage,
  getOrderingSettings,
  orFallback,
  UNKNOWN_ORDERING,
} from '@/lib/api/content';
import { getShellData } from '@/lib/api/public';
import { Routes } from '@/lib/routes';
import { businessJsonLd } from '@/lib/seo/json-ld';
import { pageMetadata } from '@/lib/seo/metadata';
import { absoluteUrl } from '@/lib/seo/site';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = staticLocale((await params).locale);
  const [t, about, page] = await Promise.all([
    getTranslations({ locale, namespace: 'seo' }),
    getTranslations({ locale, namespace: 'about' }),
    orFallback(getContentPage('about', locale), null, 'about page'),
  ]);
  return pageMetadata({
    locale,
    path: Routes.about,
    title: page?.title ?? about('title'),
    description: t('aboutDescription'),
    siteName: t('siteName'),
  });
}

export default async function AboutPage({ params }: PageProps) {
  const locale = staticLocale((await params).locale);
  const [t, page, { profile, categories }, ordering] = await Promise.all([
    getTranslations({ locale, namespace: 'about' }),
    orFallback(getContentPage('about', locale), null, 'about page'),
    getShellData(locale),
    orFallback(getOrderingSettings(), UNKNOWN_ORDERING, 'ordering settings'),
  ]);
  const title = page?.title ?? t('title');
  return (
    <>
      {profile ? (
        <JsonLd data={businessJsonLd({ profile, url: absoluteUrl(locale, Routes.about) })} />
      ) : null}
      <PageHeader title={title} trail={[{ label: title, path: Routes.about }]} />
      <AboutContent page={page} profile={profile} categories={categories} ordering={ordering} />
    </>
  );
}
