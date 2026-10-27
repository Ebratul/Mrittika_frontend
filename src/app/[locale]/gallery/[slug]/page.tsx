import { ArrowLeftIcon } from '@phosphor-icons/react/ssr';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

import { AlbumPhotos } from '@/components/gallery/album-photos';
import { PageHeader } from '@/components/pages/page-header';
import { Link } from '@/i18n/navigation';
import { staticLocale } from '@/i18n/static-locale';
import { getGalleryAlbum } from '@/lib/api/content';
import { Routes } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

const albumPath = (slug: string) => `${Routes.gallery}/${encodeURIComponent(slug)}`;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale: segment, slug } = await params;
  const locale = staticLocale(segment);
  const [t, album] = await Promise.all([
    getTranslations({ locale, namespace: 'seo' }),
    getGalleryAlbum(slug, locale),
  ]);
  if (!album) return {};
  return pageMetadata({
    locale,
    path: albumPath(album.slug),
    title: album.title,
    description: album.description ?? t('albumDescription', { album: album.title }),
    siteName: t('siteName'),
  });
}

export default async function AlbumPage({ params }: PageProps) {
  const { locale: segment, slug } = await params;
  const locale = staticLocale(segment);
  const [t, album] = await Promise.all([
    getTranslations({ locale, namespace: 'gallery' }),
    getGalleryAlbum(slug, locale),
  ]);
  if (!album) notFound();
  return (
    <>
      <PageHeader
        title={album.title}
        intro={album.description}
        trail={[
          { label: t('title'), path: Routes.gallery },
          { label: album.title, path: albumPath(album.slug) },
        ]}
      />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        {album.images.length > 0 ? (
          <AlbumPhotos albumTitle={album.title} images={album.images} />
        ) : (
          <p className="text-lg text-ink-muted">{t('albumEmpty')}</p>
        )}
        <Link
          href={Routes.gallery}
          className="mt-10 inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline"
        >
          <ArrowLeftIcon aria-hidden weight="duotone" className="size-5" />
          {t('back')}
        </Link>
      </div>
    </>
  );
}
