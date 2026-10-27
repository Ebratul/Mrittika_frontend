import { ImagesIcon } from '@phosphor-icons/react/ssr';
import Image from 'next/image';
import { useTranslations } from 'next-intl';

import { buttonClasses } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { PlaceholderImage } from '@/components/ui/placeholder-image';
import { Link } from '@/i18n/navigation';
import type { GalleryAlbumSummary } from '@/lib/api/content';
import { cn } from '@/lib/cn';
import { Routes } from '@/lib/routes';

const ASPECTS = ['aspect-[4/5]', 'aspect-[4/3]', 'aspect-square'] as const;

/** Albums as a masonry of covers in mixed shapes, like prints laid on a table. */
export function AlbumList({ albums }: { albums: readonly GalleryAlbumSummary[] }) {
  const t = useTranslations('gallery');
  if (albums.length === 0) {
    return (
      <EmptyState
        icon={<ImagesIcon weight="duotone" className="size-8" />}
        title={t('emptyTitle')}
        body={t('emptyBody')}
        action={
          <Link href={Routes.shop} className={buttonClasses('secondary')}>
            {t('emptyAction')}
          </Link>
        }
      />
    );
  }
  return (
    <ul className="columns-1 gap-5 sm:columns-2 lg:columns-3">
      {albums.map((album, index) => {
        const aspect = ASPECTS[index % ASPECTS.length];
        return (
          <li key={album.id} className="mb-5 break-inside-avoid">
            <Link
              href={`${Routes.gallery}/${encodeURIComponent(album.slug)}`}
              aria-label={t('openAlbum', { album: album.title })}
              className="group block overflow-hidden rounded-md border border-line bg-surface hover:border-primary"
            >
              <div className="overflow-hidden">
                {album.coverImageUrl ? (
                  <Image
                    src={album.coverImageUrl}
                    width={800}
                    height={800}
                    alt=""
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                    className={cn(
                      'w-full object-cover transition-transform duration-300 ease-calm group-hover:scale-105',
                      aspect,
                    )}
                  />
                ) : (
                  <PlaceholderImage className={cn('rounded-none', aspect)} />
                )}
              </div>
              <div className="p-4">
                <h2 className="text-xl font-semibold text-ink group-hover:text-primary">
                  {album.title}
                </h2>
                {album.description ? (
                  <p className="mt-1 text-ink-muted">{album.description}</p>
                ) : null}
                <p className="mt-2 text-sm font-semibold text-primary">
                  {t('photos', { count: album.imageCount })}
                </p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
