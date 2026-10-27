import type { MetadataRoute } from 'next';

import { LOCALES } from '@/i18n/routing';
import { getGalleryAlbums } from '@/lib/api/content';
import { Routes } from '@/lib/routes';
import { absoluteUrl, INDEXED_PATHS, languageAlternates } from '@/lib/seo/site';

export const revalidate = 3600;

/** Album pages come from the API; without it the sitemap still lists the fixed pages. */
async function albumPaths(): Promise<string[]> {
  try {
    const albums = await getGalleryAlbums('bn');
    return albums.map((album) => `${Routes.gallery}/${encodeURIComponent(album.slug)}`);
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = [...INDEXED_PATHS, ...(await albumPaths())];
  return paths.flatMap((path) =>
    LOCALES.map((locale) => ({
      url: absoluteUrl(locale, path),
      changeFrequency: 'weekly' as const,
      priority: path === Routes.home ? 1 : 0.7,
      alternates: { languages: languageAlternates(path, absoluteUrl) },
    })),
  );
}
