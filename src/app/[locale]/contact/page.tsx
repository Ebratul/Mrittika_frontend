import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { ContactContent } from '@/components/pages/contact-content';
import { JsonLd } from '@/components/pages/json-ld';
import { PageHeader } from '@/components/pages/page-header';
import { staticLocale } from '@/i18n/static-locale';
import {
  getDeliveryZones,
  getOrderingSettings,
  orFallback,
  UNKNOWN_ORDERING,
} from '@/lib/api/content';
import { getShellData } from '@/lib/api/public';
import { businessJsonLd } from '@/lib/seo/json-ld';
import { pageMetadata } from '@/lib/seo/metadata';
import { absoluteUrl, CONTACT_PATH } from '@/lib/seo/site';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = staticLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: 'seo' });
  return pageMetadata({
    locale,
    path: CONTACT_PATH,
    title: t('contactTitle'),
    description: t('contactDescription'),
    siteName: t('siteName'),
  });
}

export default async function ContactPage({ params }: PageProps) {
  const locale = staticLocale((await params).locale);
  const [t, { profile }, zones, ordering] = await Promise.all([
    getTranslations({ locale, namespace: 'contactPage' }),
    getShellData(locale),
    orFallback(getDeliveryZones(locale), [], 'delivery zones'),
    orFallback(getOrderingSettings(), UNKNOWN_ORDERING, 'ordering settings'),
  ]);
  return (
    <>
      {profile ? (
        <JsonLd data={businessJsonLd({ profile, url: absoluteUrl(locale, CONTACT_PATH) })} />
      ) : null}
      <PageHeader
        title={t('title')}
        intro={t('intro')}
        trail={[{ label: t('title'), path: CONTACT_PATH }]}
      />
      <ContactContent profile={profile} zones={zones} ordering={ordering} />
    </>
  );
}
