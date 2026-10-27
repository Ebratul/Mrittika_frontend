'use client';

import Image from 'next/image';
import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';

import type { ProductImage as Photo } from '@/lib/api/catalog';
import { cn } from '@/lib/cn';

import { ProductImage } from './product-image';

/** The main photo with thumbnails under it; one photo needs no thumbnails, none gets the placeholder. */
export function ProductGallery({ images, name }: { images: readonly Photo[]; name: string }) {
  const t = useTranslations('productPage');
  const format = useFormatter();
  const [index, setIndex] = useState(0);
  const current = images[index] ?? null;
  return (
    <div className="flex flex-col gap-3">
      <ProductImage
        image={current}
        name={name}
        priority
        sizes="(min-width: 1024px) 50vw, 100vw"
        className="rounded-md border border-line"
      />
      {images.length > 1 ? (
        <ul className="flex gap-2 overflow-x-auto" aria-label={t('gallery')}>
          {images.map((image, position) => (
            <li key={image.id}>
              <button
                type="button"
                aria-pressed={position === index}
                aria-label={t('thumbnail', { index: position + 1 })}
                title={format.number(position + 1)}
                onClick={() => {
                  setIndex(position);
                }}
                className={cn(
                  'relative block size-20 overflow-hidden rounded-sm border-2 transition-colors duration-200 ease-calm',
                  position === index
                    ? 'border-primary'
                    : 'border-transparent hover:border-clay-200',
                )}
              >
                <Image src={image.url} alt="" fill sizes="80px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
