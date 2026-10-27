import { ChatCircleTextIcon } from '@phosphor-icons/react/ssr';
import { useFormatter, useTranslations } from 'next-intl';

import { ReviewCard } from '@/components/reviews/review-card';
import { Stars } from '@/components/reviews/stars';
import { buttonClasses } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import type { ReviewPage } from '@/lib/api/content';
import { Routes } from '@/lib/routes';

export function ReviewsTeaser({ reviews, locale }: { reviews: ReviewPage; locale: Locale }) {
  const t = useTranslations('home.reviews');
  const format = useFormatter();
  const { summary } = reviews;
  const latest = reviews.data.slice(0, 3);
  return (
    <section aria-labelledby="reviews-title" className="bg-tint">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 id="reviews-title" className="text-3xl font-semibold text-ink sm:text-4xl">
              {t('title')}
            </h2>
            {summary.average !== null && summary.count > 0 ? (
              <div className="mt-5 flex flex-col gap-1">
                <Stars rating={Number(summary.average)} />
                <p className="font-semibold text-ink">
                  {t('average', {
                    average: format.number(Number(summary.average), { maximumFractionDigits: 1 }),
                  })}
                </p>
                <p className="text-ink-muted">{t('count', { count: summary.count })}</p>
              </div>
            ) : null}
            <Link href={Routes.reviews} className={buttonClasses('secondary', 'md', 'mt-6')}>
              {latest.length > 0 ? t('all') : t('write')}
            </Link>
          </div>
          <div className="lg:col-span-8">
            {latest.length > 0 ? (
              <ul className="grid gap-4 md:grid-cols-2">
                {latest.map((review, index) => (
                  <li key={review.id} className={index === 0 ? 'md:row-span-2' : undefined}>
                    <ReviewCard review={review} locale={locale} />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                icon={<ChatCircleTextIcon weight="duotone" className="size-8" />}
                title={t('emptyTitle')}
                body={t('emptyBody')}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
