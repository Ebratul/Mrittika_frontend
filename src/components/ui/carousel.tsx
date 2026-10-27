'use client';

import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { Children, type ReactNode, useRef } from 'react';

import { IconButton } from './icon-button';

/**
 * Scroll snapping does the sliding, so touch, trackpads and the keyboard all work without a library; the
 * buttons scroll by one view width.
 */
export function Carousel({ label, children }: { label: string; children: ReactNode }) {
  const t = useTranslations('common');
  const track = useRef<HTMLUListElement>(null);
  const slides = Children.toArray(children);

  function scroll(direction: 1 | -1) {
    const element = track.current;
    if (!element) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.scrollBy({
      left: direction * element.clientWidth * 0.9,
      behavior: reduce ? 'auto' : 'smooth',
    });
  }

  return (
    <section aria-roledescription="carousel" aria-label={label} className="relative">
      <ul
        ref={track}
        // Focusable so keyboard users can scroll the strip with the arrow keys.
        tabIndex={0}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:thin]"
      >
        {slides.map((slide, index) => (
          <li
            // Slides are positional; their order never changes while mounted.
            key={index}
            aria-roledescription="slide"
            aria-label={t('slideOf', { index: index + 1, total: slides.length })}
            className="w-[78%] shrink-0 snap-start sm:w-[calc((100%-2rem)/3)]"
          >
            {slide}
          </li>
        ))}
      </ul>
      <div className="mt-3 flex justify-end gap-2">
        <IconButton
          label={t('previous')}
          icon={<CaretLeftIcon aria-hidden className="size-5" />}
          onClick={() => {
            scroll(-1);
          }}
          className="border border-line-strong"
        />
        <IconButton
          label={t('next')}
          icon={<CaretRightIcon aria-hidden className="size-5" />}
          onClick={() => {
            scroll(1);
          }}
          className="border border-line-strong"
        />
      </div>
    </section>
  );
}
