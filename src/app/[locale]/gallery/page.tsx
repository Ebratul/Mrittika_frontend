import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { AlbumList } from '@/components/gallery/album-list';
import { PageHeader } from '@/components/pages/page-header';
import { staticLocale } from '@/i18n/static-locale';
import { getGalleryAlbums, orFallback } from '@/lib/api/content';
import { Routes } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = staticLocale((await params).locale);
  const [seo, t] = await Promise.all([
    getTranslations({ locale, namespace: 'seo' }),
    getTranslations({ locale, namespace: 'gallery' }),
  ]);
  return pageMetadata({
    locale,
    path: Routes.gallery,
    title: t('title'),
    description: seo('galleryDescription'),
    siteName: seo('siteName'),
  });
}

export default async function GalleryPage({ params }: PageProps) {
  const locale = staticLocale((await params).locale);
  const [t, albums] = await Promise.all([
    getTranslations({ locale, namespace: 'gallery' }),
    orFallback(getGalleryAlbums(locale), [], 'gallery albums'),
  ]);
  return (
    <>
      <PageHeader
        title={t('title')}
        intro={t('intro')}
        trail={[{ label: t('title'), path: Routes.gallery }]}
      />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        <AlbumList albums={albums} />
      </div>
    </>
  );
}
