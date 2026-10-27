import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { CategoryCarousel } from '@/components/home/category-carousel';
import { CtaBand } from '@/components/home/cta-band';
import { DeliveryNote } from '@/components/home/delivery-note';
import { FeaturedStrip } from '@/components/home/featured-strip';
import { Hero } from '@/components/home/hero';
import { PersonsStrip } from '@/components/home/persons-strip';
import { ProgramMenuCard } from '@/components/home/program-menu-card';
import { ReviewsTeaser } from '@/components/home/reviews-teaser';
import { SetMenuTeaser } from '@/components/home/set-menu-teaser';
import { StatsBand } from '@/components/home/stats-band';
import { WhyUs } from '@/components/home/why-us';
import { JsonLd } from '@/components/pages/json-ld';
import { Reveal } from '@/components/pages/reveal';
import { staticLocale } from '@/i18n/static-locale';
import {
  getDeliveryZones,
  getHeroSlides,
  getHomeProducts,
  getProgramMenus,
  getReviews,
  getSetMenus,
} from '@/lib/api/content';
import { getShellData } from '@/lib/api/public';
import { Routes } from '@/lib/routes';
import { businessJsonLd } from '@/lib/seo/json-ld';
import { pageMetadata } from '@/lib/seo/metadata';
import { absoluteUrl } from '@/lib/seo/site';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = staticLocale((await params).locale);
  const t = await getTranslations({ locale, namespace: 'seo' });
  return pageMetadata({
    locale,
    path: Routes.home,
    title: t('homeTitle'),
    description: t('homeDescription'),
    siteName: t('siteName'),
    absoluteTitle: true,
  });
}

/** One failing section must not take the home page down; it is logged and left out. */
function settled<T>(result: PromiseSettledResult<T>, fallback: T, section: string): T {
  if (result.status === 'fulfilled') return result.value;
  console.error(`home section ${section} unavailable:`, String(result.reason));
  return fallback;
}

const NO_REVIEWS = {
  data: [],
  meta: { page: 1, pageSize: 9, total: 0, totalPages: 0 },
  summary: { average: null, count: 0, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } },
};

export default async function HomePage({ params }: PageProps) {
  const locale = staticLocale((await params).locale);
  const [shell, [slides, products, tiers, setMenus, reviews, zones]] = await Promise.all([
    getShellData(locale),
    Promise.allSettled([
      getHeroSlides(locale),
      getHomeProducts(locale),
      getProgramMenus(locale),
      getSetMenus(locale),
      getReviews(1, locale),
      getDeliveryZones(locale),
    ]),
  ]);
  const reviewPage = settled(reviews, NO_REVIEWS, 'reviews');
  const { profile, categories } = shell;

  return (
    <>
      {profile ? (
        <JsonLd
          data={businessJsonLd({
            profile,
            url: absoluteUrl(locale, Routes.home),
            reviews: reviewPage.summary,
          })}
        />
      ) : null}
      <Hero slides={settled(slides, [], 'slides')} />
      <PersonsStrip />
      <Reveal>
        <CategoryCarousel categories={categories} />
      </Reveal>
      <Reveal>
        <FeaturedStrip products={settled(products, [], 'products')} />
      </Reveal>
      <Reveal>
        <ProgramMenuCard tiers={settled(tiers, [], 'program menus')} />
      </Reveal>
      <Reveal>
        <SetMenuTeaser menus={settled(setMenus, [], 'set menus')} />
      </Reveal>
      {profile ? <StatsBand stats={profile.stats} /> : null}
      <Reveal>
        <WhyUs />
      </Reveal>
      <Reveal>
        <ReviewsTeaser reviews={reviewPage} locale={locale} />
      </Reveal>
      <Reveal>
        <DeliveryNote zones={settled(zones, [], 'delivery zones')} />
      </Reveal>
      <CtaBand phone={profile?.phones[0] ?? null} />
    </>
  );
}
