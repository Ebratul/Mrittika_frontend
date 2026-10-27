'use client';

import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react/ssr';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { AlpanaRosette } from '@/components/site/alpana-rosette';
import { buttonClasses } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { PlaceholderImage } from '@/components/ui/placeholder-image';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';
import { Routes } from '@/lib/routes';

export interface ShowcaseSlide {
  id: string;
  title: string;
  subtitle: string | null;
  ctaLabel: string | null;
  ctaHref: string | null;
  image: { url: string; width: number; height: number } | null;
}

/**
 * Words on the left, the photo pushed off-centre on the right with a clay block and an alpana stamp behind it.
 * Several slides get previous/next controls; nothing moves on its own, so nobody has to chase the text.
 */
export function HeroShowcase({ slides }: { slides: readonly ShowcaseSlide[] }) {
  const t = useTranslations('home.hero');
  const common = useTranslations('common');
  const [index, setIndex] = useState(0);
  const slide = slides[index] ?? slides[0];
  if (!slide) return null;
  const many = slides.length > 1;
  const go = (step: 1 | -1) => {
    setIndex((current) => (current + step + slides.length) % slides.length);
  };

  return (
    <section
      aria-roledescription={many ? 'carousel' : undefined}
      aria-label={t('slides')}
      className="relative overflow-hidden"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pt-8 pb-14 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:pt-14 lg:pb-20">
        <div
          className="flex flex-col items-start lg:col-span-6"
          aria-live={many ? 'polite' : undefined}
        >
          <p className="flex items-center gap-2.5 text-sm font-semibold text-primary before:size-2 before:rotate-45 before:bg-accent">
            {t('eyebrow')}
          </p>
          <h1 className="mt-4 text-4xl font-semibold text-ink sm:text-5xl lg:text-[3.5rem]">
            {slide.title}
          </h1>
          {slide.subtitle ? (
            <p className="mt-5 max-w-xl text-lg text-ink-muted">{slide.subtitle}</p>
          ) : null}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={slide.ctaHref ?? Routes.shop} className={buttonClasses('primary', 'lg')}>
              {slide.ctaHref && slide.ctaLabel ? slide.ctaLabel : t('order')}
            </Link>
            <Link href={Routes.programMenu} className={buttonClasses('secondary', 'lg')}>
              {t('booking')}
            </Link>
          </div>
          {many ? (
            <div className="mt-8 flex items-center gap-2">
              <IconButton
                label={common('previous')}
                icon={<CaretLeftIcon aria-hidden className="size-5" />}
                onClick={() => {
                  go(-1);
                }}
                className="border border-line-strong"
              />
              <ol className="flex items-center">
                {slides.map((item, itemIndex) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-label={t('showSlide', { index: itemIndex + 1 })}
                      aria-current={itemIndex === index ? 'true' : undefined}
                      onClick={() => {
                        setIndex(itemIndex);
                      }}
                      className="group inline-flex size-11 items-center justify-center rounded-sm"
                    >
                      <span
                        className={cn(
                          'block h-1.5 rounded-full transition-[width,background-color] duration-200 ease-calm',
                          itemIndex === index
                            ? 'w-6 bg-primary'
                            : 'w-3 bg-stone-300 group-hover:bg-stone-500',
                        )}
                      />
                    </button>
                  </li>
                ))}
              </ol>
              <IconButton
                label={common('next')}
                icon={<CaretRightIcon aria-hidden className="size-5" />}
                onClick={() => {
                  go(1);
                }}
                className="border border-line-strong"
              />
            </div>
          ) : null}
        </div>

        <div className="relative lg:col-span-6 lg:pl-8">
          <div
            aria-hidden
            className="absolute -top-4 right-0 bottom-10 left-10 rounded-md bg-clay-100 sm:left-16 lg:-top-6 lg:-right-6"
          />
          <div className="relative overflow-hidden rounded-md shadow-overlay sm:mr-10 lg:mr-0">
            {slide.image ? (
              <Image
                key={slide.id}
                src={slide.image.url}
                width={slide.image.width}
                height={slide.image.height}
                alt={slide.title}
                sizes="(min-width: 1024px) 45vw, 100vw"
                priority={index === 0}
                className="aspect-[4/3] w-full object-cover lg:aspect-[5/6]"
              />
            ) : (
              <PlaceholderImage className="aspect-[4/3] rounded-none lg:aspect-[5/6]" />
            )}
          </div>
          <AlpanaRosette className="absolute -bottom-8 -left-2 size-28 rounded-full bg-page p-2 text-primary sm:size-32 lg:-left-6" />
        </div>
      </div>
    </section>
  );
}
