import { ChatCircleTextIcon } from '@phosphor-icons/react/ssr';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { JsonLd } from '@/components/pages/json-ld';
import { PageHeader } from '@/components/pages/page-header';
import { RatingSummary } from '@/components/reviews/rating-summary';
import { ReviewCard } from '@/components/reviews/review-card';
import { ReviewForm } from '@/components/reviews/review-form';
import { EmptyState } from '@/components/ui/empty-state';
import { Pagination } from '@/components/ui/pagination';
import { staticLocale } from '@/i18n/static-locale';
import { getReviews } from '@/lib/api/content';
import { getShellData } from '@/lib/api/public';
import { Routes } from '@/lib/routes';
import { businessJsonLd } from '@/lib/seo/json-ld';
import { pageMetadata } from '@/lib/seo/metadata';
import { absoluteUrl } from '@/lib/seo/site';

interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = staticLocale((await params).locale);
  const [seo, t] = await Promise.all([
    getTranslations({ locale, namespace: 'seo' }),
    getTranslations({ locale, namespace: 'reviews' }),
  ]);
  return pageMetadata({
    locale,
    path: Routes.reviews,
    title: t('title'),
    description: seo('reviewsDescription'),
    siteName: seo('siteName'),
  });
}

function pageNumber(value: string | string[] | undefined): number {
  const parsed = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

export default async function ReviewsPage({ params, searchParams }: PageProps) {
  const locale = staticLocale((await params).locale);
  const page = pageNumber((await searchParams).page);
  const [t, reviews, { profile }] = await Promise.all([
    getTranslations({ locale, namespace: 'reviews' }),
    getReviews(page, locale),
    getShellData(locale),
  ]);
  return (
    <>
      {profile ? (
        <JsonLd
          data={businessJsonLd({
            profile,
            url: absoluteUrl(locale, Routes.reviews),
            reviews: reviews.summary,
          })}
        />
      ) : null}
      <PageHeader
        title={t('title')}
        intro={t('intro')}
        trail={[{ label: t('title'), path: Routes.reviews }]}
      />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
        <div className="flex flex-col gap-8 lg:col-span-7">
          <RatingSummary summary={reviews.summary} />
          <section aria-labelledby="list-title">
            <h2 id="list-title" className="text-2xl font-semibold text-ink">
              {t('listTitle')}
            </h2>
            {reviews.data.length > 0 ? (
              <ul className="mt-5 columns-1 gap-4 md:columns-2">
                {reviews.data.map((review) => (
                  <li key={review.id} className="mb-4 break-inside-avoid">
                    <ReviewCard review={review} locale={locale} />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-5">
                <EmptyState
                  icon={<ChatCircleTextIcon weight="duotone" className="size-8" />}
                  title={t('emptyTitle')}
                  body={t('emptyBody')}
                />
              </div>
            )}
            <div className="mt-6">
              <Pagination
                page={reviews.meta.page}
                totalPages={reviews.meta.totalPages}
                hrefFor={(target) => `${Routes.reviews}?page=${String(target)}`}
              />
            </div>
          </section>
        </div>
        <section
          aria-labelledby="form-title"
          className="relative self-start rounded-md border border-line bg-surface p-6 lg:sticky lg:top-40 lg:col-span-5"
        >
          <h2 id="form-title" className="text-2xl font-semibold text-ink">
            {t('formTitle')}
          </h2>
          <p className="mt-1 mb-5 text-ink-muted">{t('formIntro')}</p>
          <ReviewForm />
        </section>
      </div>
    </>
  );
}
