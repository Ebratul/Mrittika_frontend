import { ArrowSquareOutIcon, MapPinIcon, PhoneIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';

import { buttonClasses } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import type { ContentPage, OrderingSettings } from '@/lib/api/content';
import type { BusinessProfile, Category } from '@/lib/api/public';
import { safeExternalUrl, telHref } from '@/lib/contact';
import { Routes } from '@/lib/routes';

import { Markdown } from './markdown';
import { Reveal } from './reveal';

const STORY = ['events', 'quality', 'custom', 'commitment'] as const;

interface AboutContentProps {
  page: ContentPage | null;
  profile: BusinessProfile | null;
  categories: readonly Category[];
  ordering: OrderingSettings;
}

export function AboutContent({ page, profile, categories, ordering }: AboutContentProps) {
  const t = useTranslations('about');
  const mapUrl = safeExternalUrl(profile?.mapUrl);
  const phone = profile?.phones[0] ?? null;
  return (
    <div className="mx-auto grid max-w-7xl gap-12 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
      <div className="flex flex-col gap-14 lg:col-span-8">
        {page ? <Markdown source={page.body} /> : null}

        <Reveal>
          <ol className="flex flex-col gap-8">
            {STORY.map((key, index) => (
              <li key={key} className="grid gap-2 sm:grid-cols-[4rem_1fr] sm:gap-6">
                <span
                  aria-hidden
                  className="font-display text-4xl leading-none text-clay-300 tabular"
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="border-t border-line pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
                  <h2 className="text-2xl font-semibold text-ink">{t(`${key}Title`)}</h2>
                  <p className="mt-2 text-lg text-ink-muted">{t(`${key}Body`)}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>

        {categories.length > 0 ? (
          <Reveal>
            <section aria-labelledby="highlights-title">
              <h2 id="highlights-title" className="text-2xl font-semibold text-ink">
                {t('highlightsTitle')}
              </h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {categories.map((category) => (
                  <li key={category.id}>
                    <Link
                      href={Routes.category(category.slug)}
                      className="inline-flex min-h-11 items-center rounded-sm border border-line-strong bg-surface px-4 font-semibold text-ink hover:border-primary hover:text-primary"
                    >
                      {category.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </Reveal>
        ) : null}
      </div>

      <aside className="flex flex-col gap-6 lg:col-span-4">
        <section
          aria-labelledby="quick-title"
          className="rounded-md bg-earth-900 p-6 text-rice-50 lg:sticky lg:top-40"
        >
          <h2 id="quick-title" className="text-2xl font-semibold text-rice-50">
            {t('quickTitle')}
          </h2>
          <p className="mt-2 text-stone-200">{t('quickBody')}</p>
          {ordering.minLeadHours ? (
            <p className="mt-3 font-semibold text-turmeric-300">
              {t('leadTime', { hours: ordering.minLeadHours })}
            </p>
          ) : null}
          <div className="mt-5 flex flex-col gap-3">
            <Link href={Routes.dala} className={buttonClasses('primary', 'lg')}>
              {t('quickDala')}
            </Link>
            <Link
              href={Routes.programMenu}
              className={buttonClasses(
                'ghost',
                'lg',
                'border border-rice-50 text-rice-50 hover:bg-earth-800',
              )}
            >
              {t('quickBooking')}
            </Link>
            {phone ? (
              <a
                href={telHref(phone)}
                className="inline-flex min-h-11 items-center gap-2 font-semibold tabular hover:text-turmeric-300"
              >
                <PhoneIcon aria-hidden weight="duotone" className="size-5" />
                {phone}
              </a>
            ) : null}
          </div>
        </section>

        <section
          aria-labelledby="map-title"
          className="rounded-md border border-line bg-surface p-6"
        >
          <h2 id="map-title" className="flex items-center gap-2 text-xl font-semibold text-ink">
            <MapPinIcon aria-hidden weight="duotone" className="size-6 text-primary" />
            {t('mapTitle')}
          </h2>
          {profile ? <p className="mt-2 text-ink">{profile.address}</p> : null}
          {mapUrl ? (
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses('secondary', 'md', 'mt-4')}
            >
              {t('mapOpen')}
              <ArrowSquareOutIcon aria-hidden weight="duotone" className="size-5" />
            </a>
          ) : (
            <p className="mt-4 rounded-sm border border-dashed border-line-strong bg-rice-100 px-4 py-6 text-center text-sm font-medium text-rice-800">
              {t('mapMissing')}
            </p>
          )}
        </section>
      </aside>
    </div>
  );
}
