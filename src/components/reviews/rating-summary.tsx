import { useFormatter, useTranslations } from 'next-intl';

import type { ReviewSummary } from '@/lib/api/content';

import { Stars } from './stars';

export function RatingSummary({ summary }: { summary: ReviewSummary }) {
  const t = useTranslations('reviews');
  const format = useFormatter();
  const average = summary.average === null ? null : Number(summary.average);
  const averageText =
    average === null ? null : format.number(average, { maximumFractionDigits: 1 });
  return (
    <section
      aria-labelledby="summary-title"
      className="rounded-md border border-line bg-surface p-6"
    >
      <h2 id="summary-title" className="text-lg font-semibold text-ink">
        {t('summaryTitle')}
      </h2>
      <div className="mt-3 flex items-center gap-4">
        {averageText !== null && average !== null ? (
          <>
            <p className="font-display text-5xl font-semibold text-ink tabular">
              <span className="sr-only">{t('averageLabel', { average: averageText })}</span>
              <span aria-hidden>{t('average', { average: averageText })}</span>
            </p>
            <Stars rating={average} />
          </>
        ) : null}
      </div>
      <p className="mt-1 text-ink-muted">{t('count', { count: summary.count })}</p>
      <h3 className="sr-only">{t('distribution')}</h3>
      <ul className="mt-5 flex flex-col gap-2">
        {([5, 4, 3, 2, 1] as const).map((stars) => {
          const count = summary.distribution[stars];
          const share = summary.count > 0 ? (count / summary.count) * 100 : 0;
          return (
            <li key={stars} className="grid grid-cols-[2rem_1fr_2.5rem] items-center gap-3 text-sm">
              <span className="sr-only">{t('distributionRow', { stars, count })}</span>
              <span aria-hidden className="font-semibold text-ink tabular">
                {format.number(stars)}★
              </span>
              <span aria-hidden className="h-2 overflow-hidden rounded-full bg-stone-100">
                <span
                  className="block h-full rounded-full bg-accent"
                  style={{ width: `${String(share)}%` }}
                />
              </span>
              <span aria-hidden className="text-right text-ink-muted tabular">
                {format.number(count)}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
