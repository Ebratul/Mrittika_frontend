import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

import { BusinessCard } from '@/components/pages/business-card';
import { JsonLd } from '@/components/pages/json-ld';
import { PageHeader } from '@/components/pages/page-header';
import { staticLocale } from '@/i18n/static-locale';
import { getBusinessProfile } from '@/lib/api/public';
import { Routes } from '@/lib/routes';
import { businessJsonLd } from '@/lib/seo/json-ld';
import { pageMetadata } from '@/lib/seo/metadata';
import { absoluteUrl } from '@/lib/seo/site';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = staticLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: 'seo' });
  return pageMetadata({
    locale,
    path: Routes.businessCard,
    title: t('businessCardTitle'),
    description: t('businessCardDescription'),
    siteName: t('siteName'),
  });
}

export default async function BusinessCardPage({ params }: PageProps) {
  const locale = staticLocale((await params).locale);
  const [t, profile] = await Promise.all([
    getTranslations({ locale, namespace: 'businessCard' }),
    getBusinessProfile(locale).catch(() => null),
  ]);
  if (!profile) notFound();
  const home = absoluteUrl(locale, Routes.home);
  return (
    <>
      <JsonLd data={businessJsonLd({ profile, url: absoluteUrl(locale, Routes.businessCard) })} />
      <PageHeader
        title={t('title')}
        intro={t('intro')}
        trail={[{ label: t('title'), path: Routes.businessCard }]}
      />
      <BusinessCard profile={profile} siteUrl={home} />
    </>
  );
}
