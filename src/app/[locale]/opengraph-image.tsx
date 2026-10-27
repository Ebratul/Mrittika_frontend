import { getTranslations } from 'next-intl/server';

import { OG_SIZE, renderOgImage } from '@/lib/seo/og-image';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Mrittika Catering Service';

/** The share image for every page of the site (see renderOgImage for why it is always in English). */
export default async function OpenGraphImage() {
  const t = await getTranslations({ locale: 'en', namespace: 'seo' });
  return renderOgImage({ title: t('siteName'), tagline: t('ogTagline') });
}
