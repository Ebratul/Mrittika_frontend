import { useTranslations } from 'next-intl';

import type { HeroSlide } from '@/lib/api/content';

import { HeroShowcase, type ShowcaseSlide } from './hero-showcase';

/** Slide links come from the admin; only paths inside this site are followed. */
function internalHref(href: string | null): string | null {
  if (!href?.startsWith('/') || href.startsWith('//')) return null;
  return href;
}

/**
 * The owner's slides when there are any; otherwise the written headline with a labelled photo placeholder, so the
 * page never opens on an empty band.
 */
export function Hero({ slides }: { slides: readonly HeroSlide[] }) {
  const t = useTranslations('home.hero');
  const shown: ShowcaseSlide[] =
    slides.length > 0
      ? slides.map((slide) => ({
          id: slide.id,
          title: slide.title,
          subtitle: slide.subtitle,
          ctaLabel: slide.ctaLabel,
          ctaHref: internalHref(slide.ctaHref),
          image: slide.image
            ? { url: slide.image.url, width: slide.image.width, height: slide.image.height }
            : null,
        }))
      : [
          {
            id: 'default',
            title: t('title'),
            subtitle: t('subtitle'),
            ctaLabel: null,
            ctaHref: null,
            image: null,
          },
        ];
  return <HeroShowcase slides={shown} />;
}
