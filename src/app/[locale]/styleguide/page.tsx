import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import { Badge } from '@/components/ui/badge';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Carousel } from '@/components/ui/carousel';
import { Pagination } from '@/components/ui/pagination';
import { PlaceholderImage } from '@/components/ui/placeholder-image';
import { PriceText } from '@/components/ui/price-text';
import { Skeleton } from '@/components/ui/skeleton';
import { staticLocale } from '@/i18n/static-locale';
import { Routes } from '@/lib/routes';

import { ChoiceDemos, FeedbackDemos, FormDemos, OverlayDemos, TabsDemo } from './demos';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'styleguide' });
  // A working page for the team, not for search engines.
  return { title: t('title'), robots: { index: false, follow: false } };
}

const RAMPS = ['clay', 'earth', 'turmeric', 'leaf', 'rice', 'stone'] as const;
const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;
const SEMANTIC = [
  ['page', 'bg-page'],
  ['surface', 'bg-surface'],
  ['tint', 'bg-tint'],
  ['ink', 'bg-ink'],
  ['ink-muted', 'bg-ink-muted'],
  ['line-strong', 'bg-line-strong'],
  ['primary', 'bg-primary'],
  ['accent', 'bg-accent'],
  ['success', 'bg-success'],
  ['danger', 'bg-danger'],
] as const;

// Tailwind only generates classes it can see written out in full.
const SWATCH: Record<(typeof RAMPS)[number], Record<(typeof STEPS)[number], string>> = {
  clay: {
    50: 'bg-clay-50',
    100: 'bg-clay-100',
    200: 'bg-clay-200',
    300: 'bg-clay-300',
    400: 'bg-clay-400',
    500: 'bg-clay-500',
    600: 'bg-clay-600',
    700: 'bg-clay-700',
    800: 'bg-clay-800',
    900: 'bg-clay-900',
    950: 'bg-clay-950',
  },
  earth: {
    50: 'bg-earth-50',
    100: 'bg-earth-100',
    200: 'bg-earth-200',
    300: 'bg-earth-300',
    400: 'bg-earth-400',
    500: 'bg-earth-500',
    600: 'bg-earth-600',
    700: 'bg-earth-700',
    800: 'bg-earth-800',
    900: 'bg-earth-900',
    950: 'bg-earth-950',
  },
  turmeric: {
    50: 'bg-turmeric-50',
    100: 'bg-turmeric-100',
    200: 'bg-turmeric-200',
    300: 'bg-turmeric-300',
    400: 'bg-turmeric-400',
    500: 'bg-turmeric-500',
    600: 'bg-turmeric-600',
    700: 'bg-turmeric-700',
    800: 'bg-turmeric-800',
    900: 'bg-turmeric-900',
    950: 'bg-turmeric-950',
  },
  leaf: {
    50: 'bg-leaf-50',
    100: 'bg-leaf-100',
    200: 'bg-leaf-200',
    300: 'bg-leaf-300',
    400: 'bg-leaf-400',
    500: 'bg-leaf-500',
    600: 'bg-leaf-600',
    700: 'bg-leaf-700',
    800: 'bg-leaf-800',
    900: 'bg-leaf-900',
    950: 'bg-leaf-950',
  },
  rice: {
    50: 'bg-rice-50',
    100: 'bg-rice-100',
    200: 'bg-rice-200',
    300: 'bg-rice-300',
    400: 'bg-rice-400',
    500: 'bg-rice-500',
    600: 'bg-rice-600',
    700: 'bg-rice-700',
    800: 'bg-rice-800',
    900: 'bg-rice-900',
    950: 'bg-rice-950',
  },
  stone: {
    50: 'bg-stone-50',
    100: 'bg-stone-100',
    200: 'bg-stone-200',
    300: 'bg-stone-300',
    400: 'bg-stone-400',
    500: 'bg-stone-500',
    600: 'bg-stone-600',
    700: 'bg-stone-700',
    800: 'bg-stone-800',
    900: 'bg-stone-900',
    950: 'bg-stone-950',
  },
};

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section
      aria-labelledby={id}
      className="border-t border-line py-10 lg:grid lg:grid-cols-[14rem_1fr] lg:gap-10"
    >
      <h2 id={id} className="mb-6 text-2xl font-semibold lg:mb-0">
        {title}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export default async function StyleguidePage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = staticLocale((await params).locale);
  const [t, nav, product] = await Promise.all([
    getTranslations({ locale, namespace: 'styleguide' }),
    getTranslations({ locale, namespace: 'nav' }),
    getTranslations({ locale, namespace: 'product' }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
      <header className="py-10 lg:py-14">
        <Breadcrumb items={[{ label: nav('shop'), href: Routes.shop }, { label: t('title') }]} />
        <h1 className="mt-4 text-4xl font-semibold sm:text-5xl">{t('title')}</h1>
        <p className="mt-4 max-w-2xl text-lg text-ink-muted">{t('intro')}</p>
      </header>

      <Section id="sg-colours" title={t('colours')}>
        <div className="flex flex-col gap-4">
          {RAMPS.map((ramp) => (
            <div key={ramp}>
              <p className="mb-1.5 text-sm font-semibold">{ramp}</p>
              <ul className="grid grid-cols-6 gap-1 sm:grid-cols-11">
                {STEPS.map((step) => (
                  <li key={step} className="flex flex-col gap-1">
                    <span className={`h-10 rounded-sm border border-line ${SWATCH[ramp][step]}`} />
                    <span className="text-xs text-ink-muted tabular">{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <p className="mb-1.5 text-sm font-semibold">{t('tokens')}</p>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {SEMANTIC.map(([name, swatch]) => (
                <li key={name} className="flex items-center gap-2">
                  <span className={`size-8 shrink-0 rounded-sm border border-line ${swatch}`} />
                  <code className="text-sm">{name}</code>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section id="sg-type" title={t('type')}>
        <p className="font-display text-4xl leading-snug font-semibold sm:text-5xl">
          {t('typeSample')}
        </p>
        <p className="mt-4 text-2xl font-semibold">{t('typeSample')}</p>
        <p className="mt-4 max-w-prose text-base">
          {t('tabDalaBody')} {t('tabProgramBody')} {t('tabSetBody')}
        </p>
      </Section>

      <Section id="sg-buttons" title={t('buttons')}>
        <div className="flex flex-wrap gap-3">
          <Button size="lg">{t('primary')}</Button>
          <Button variant="secondary" size="lg">
            {t('secondary')}
          </Button>
          <Button variant="ghost" size="lg">
            {t('ghost')}
          </Button>
          <Button variant="danger" size="lg">
            {t('danger')}
          </Button>
          <Button disabled size="lg">
            {t('primary')}
          </Button>
        </div>
      </Section>

      <Section id="sg-forms" title={t('forms')}>
        <FormDemos />
      </Section>

      <Section id="sg-choices" title={t('choices')}>
        <ChoiceDemos />
      </Section>

      <Section id="sg-badges" title={t('badges')}>
        <div className="flex flex-wrap items-center gap-3">
          <Badge tone="hot">{product('hot')}</Badge>
          <Badge tone="success">{product('inStock')}</Badge>
          <Badge tone="danger">{product('outOfStock')}</Badge>
          <Badge>{product('deliveryLater')}</Badge>
        </div>
        <div className="mt-5 flex flex-wrap items-baseline gap-6 text-xl">
          <PriceText paisa={415000} />
          <PriceText paisa={1250000} compareAtPaisa={1400000} />
          <PriceText paisa={12000050} />
        </div>
      </Section>

      <Section id="sg-overlays" title={t('overlays')}>
        <OverlayDemos />
      </Section>

      <Section id="sg-feedback" title={t('feedback')}>
        <FeedbackDemos />
        <div className="mt-6 grid gap-3 sm:max-w-md">
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      </Section>

      <Section id="sg-tabs" title={t('tabs')}>
        <TabsDemo />
      </Section>

      <Section id="sg-images" title={t('images')}>
        <p className="mb-4 max-w-prose text-ink-muted">{t('imagesBody')}</p>
        <Carousel label={t('carousel')}>
          {[1, 2, 3, 4, 5].map((index) => (
            <figure key={index}>
              <PlaceholderImage />
              <figcaption className="mt-2 text-sm text-ink-muted">
                {t('slide', { index })}
              </figcaption>
            </figure>
          ))}
        </Carousel>
      </Section>

      <Section id="sg-navigation" title={t('navigation')}>
        <Pagination
          page={4}
          totalPages={9}
          hrefFor={(page) => `${Routes.shop}?page=${String(page)}`}
        />
      </Section>
    </div>
  );
}
