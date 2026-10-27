import { useFormatter, useTranslations } from 'next-intl';

import type { BusinessProfile } from '@/lib/api/public';

const STAT_KEYS = ['yearsInBusiness', 'eventsServed', 'customersServed', 'dishesOnMenu'] as const;

/** Only the figures the owner has entered; none are made up to fill the row. */
export function StatsBand({ stats }: { stats: BusinessProfile['stats'] }) {
  const t = useTranslations('home.stats');
  const format = useFormatter();
  const shown = STAT_KEYS.flatMap((key) => {
    const value = stats[key];
    return typeof value === 'number' && value > 0 ? [{ key, value }] : [];
  });
  if (shown.length === 0) return null;
  return (
    <section aria-labelledby="stats-title" className="border-y border-line bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <h2 id="stats-title" className="sr-only">
          {t('title')}
        </h2>
        <dl className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          {shown.map(({ key, value }) => (
            <div key={key} className="flex flex-col-reverse border-l-2 border-accent pl-4">
              <dt className="text-ink-muted">{t(key)}</dt>
              <dd className="font-display text-4xl font-semibold text-primary tabular">
                {format.number(value)}+
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
