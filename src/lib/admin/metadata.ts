import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { staticLocale } from '@/i18n/static-locale';

interface PageProps {
  params: Promise<{ locale: string }>;
}

/** generateMetadata for an admin page: its title from adminShell.titles, never indexed. */
export function adminMetadata(key: string) {
  return async ({ params }: PageProps): Promise<Metadata> => {
    const locale = staticLocale((await params).locale);
    const t = await getTranslations({ locale, namespace: 'adminShell.titles' });
    return { title: t(key), robots: { index: false, follow: false } };
  };
}

/** Validates the locale segment of an admin page and enables static rendering of its frame. */
export async function adminPageLocale({ params }: PageProps) {
  return staticLocale((await params).locale);
}
