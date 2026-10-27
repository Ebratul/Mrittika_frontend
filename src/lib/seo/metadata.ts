import type { Metadata } from 'next';

import type { Locale } from '@/i18n/routing';

import { languageAlternates, localizedPath } from './site';

const OG_LOCALE: Record<Locale, string> = { bn: 'bn_BD', en: 'en_GB' };

interface PageMetadataInput {
  locale: Locale;
  /** The page's path without the locale prefix, as in `Routes`. */
  path: string;
  title: string;
  description: string;
  siteName: string;
  /** The home page's title stands alone instead of going through the layout's "%s · site" template. */
  absoluteTitle?: boolean;
}

/** Canonical, hreflang and Open Graph for one page; the alternates point at this page, never at the home page. */
export function pageMetadata({
  locale,
  path,
  title,
  description,
  siteName,
  absoluteTitle = false,
}: PageMetadataInput): Metadata {
  const canonical = localizedPath(locale, path);
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical, languages: languageAlternates(path) },
    openGraph: {
      type: 'website',
      siteName,
      title,
      description,
      url: canonical,
      locale: OG_LOCALE[locale],
      alternateLocale: Object.entries(OG_LOCALE)
        .filter(([key]) => key !== locale)
        .map(([, value]) => value),
    },
    twitter: { card: 'summary_large_image', title, description },
  };
}
