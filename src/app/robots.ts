import type { MetadataRoute } from 'next';

import { LOCALES } from '@/i18n/routing';
import { siteUrl } from '@/lib/seo/site';

/** Both languages are indexed; the styleguide and the admin are not. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/admin',
        ...LOCALES.flatMap((locale) => [`/${locale}/styleguide`, `/${locale}/admin`]),
      ],
    },
    sitemap: new URL('/sitemap.xml', siteUrl()).toString(),
  };
}
