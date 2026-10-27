'use client';

import { CaretLeftIcon, CaretRightIcon, XIcon } from '@phosphor-icons/react/ssr';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

import { IconButton } from '@/components/ui/icon-button';
import type { GalleryImage } from '@/lib/api/content';

interface AlbumPhotosProps {
  albumTitle: string;
  images: readonly GalleryImage[];
}

/**
 * Masonry of the album's photos; each opens a lightbox on the native modal <dialog> (focus stays inside, Escape
 * closes, the page behind is inert). Arrow keys move between photos and focus returns to the photo opened.
 */
export function AlbumPhotos({ albumTitle, images }: AlbumPhotosProps) {
  const t = useTranslations('gallery');
  const common = useTranslations('common');
  const dialog = useRef<HTMLDialogElement>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open !== null && !element.open) element.showModal();
    if (open === null && element.open) element.close();
  }, [open]);

  const caption = (image: GalleryImage, index: number) =>
    image.caption ?? t('photoOf', { album: albumTitle, index: index + 1 });
  const step = (by: 1 | -1) => {
    setOpen((current) =>
      current === null ? null : (current + by + images.length) % images.length,
    );
  };
  const current = open === null ? null : images[open];

  return (
    <>
      <ul className="columns-2 gap-3 sm:gap-4 lg:columns-3">
        {images.map((image, index) => (
          <li key={image.id} className="mb-3 break-inside-avoid sm:mb-4">
            <button
              ref={(element) => {
                triggers.current[index] = element;
              }}
              type="button"
              aria-label={t('openPhoto', { caption: caption(image, index) })}
              onClick={() => {
                setOpen(index);
              }}
              className="group block w-full overflow-hidden rounded-md"
            >
              <Image
                src={image.url}
                width={image.width}
                height={image.height}
                alt=""
                sizes="(min-width: 1024px) 30vw, 50vw"
                className="h-auto w-full transition-transform duration-300 ease-calm group-hover:scale-105"
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-label={t('lightbox')}
        onClose={() => {
          const last = open;
          setOpen(null);
          if (last !== null) triggers.current[last]?.focus();
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') step(1);
          if (event.key === 'ArrowLeft') step(-1);
        }}
        className="m-auto h-dvh max-h-none w-screen max-w-none bg-earth-950 p-0 text-rice-50 backdrop:bg-earth-950/90 open:flex open:flex-col"
      >
        <div className="flex items-center justify-between gap-4 px-4 py-2">
          <p className="text-sm tabular" aria-live="polite">
            {open === null ? null : t('counter', { index: open + 1, total: images.length })}
          </p>
          <IconButton
            label={common('close')}
            icon={<XIcon aria-hidden className="size-6" />}
            onClick={() => dialog.current?.close()}
            className="text-rice-50 hover:bg-earth-800 hover:text-turmeric-300"
          />
        </div>
        {current && open !== null ? (
          <figure className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-4 pb-4">
            <Image
              key={current.id}
              src={current.url}
              width={current.width}
              height={current.height}
              alt={caption(current, open)}
              sizes="100vw"
              className="max-h-[75dvh] w-auto max-w-full object-contain"
            />
            <figcaption className="text-center text-rice-100">{caption(current, open)}</figcaption>
          </figure>
        ) : null}
        {images.length > 1 ? (
          <div className="flex justify-center gap-3 pb-4">
            <IconButton
              label={t('previousPhoto')}
              icon={<CaretLeftIcon aria-hidden className="size-6" />}
              onClick={() => {
                step(-1);
              }}
              className="border border-earth-700 text-rice-50 hover:bg-earth-800 hover:text-turmeric-300"
            />
            <IconButton
              label={t('nextPhoto')}
              icon={<CaretRightIcon aria-hidden className="size-6" />}
              onClick={() => {
                step(1);
              }}
              className="border border-earth-700 text-rice-50 hover:bg-earth-800 hover:text-turmeric-300"
            />
          </div>
        ) : null}
      </dialog>
    </>
  );
}
