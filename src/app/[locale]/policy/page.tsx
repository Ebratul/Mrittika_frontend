import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

import { LegalPage } from '@/components/pages/legal-page';
import { staticLocale } from '@/i18n/static-locale';
import { getContentPage, orFallback } from '@/lib/api/content';
import { Routes } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = staticLocale((await params).locale);
  const [t, page] = await Promise.all([
    getTranslations({ locale, namespace: 'seo' }),
    orFallback(getContentPage('policy', locale), null, 'policy page'),
  ]);
  if (!page) return {};
  return pageMetadata({
    locale,
    path: Routes.policy,
    title: page.title,
    description: t('legalDescription', { title: page.title }),
    siteName: t('siteName'),
  });
}

export default async function PolicyPage({ params }: PageProps) {
  const locale = staticLocale((await params).locale);
  const page = await orFallback(getContentPage('policy', locale), null, 'policy page');
  if (!page) notFound();
  return <LegalPage page={page} path={Routes.policy} />;
}
