import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import { Routes } from '@/lib/routes';

/** Every dala comes in these party sizes (business rules §1.1). */
export const DALA_PERSONS = [2, 3, 4, 6, 8, 10] as const;

/**
 * The dala question as a row of plates: one tap on a head count opens the dala category already filtered to that
 * size.
 */
export function PersonsStrip() {
  const t = useTranslations('home.persons');
  return (
    <section aria-labelledby="persons-title" className="bg-earth-900 text-rice-50">
      <div className="paper-grain relative">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-12 lg:py-12">
          <div>
            <h2 id="persons-title" className="text-3xl font-semibold text-rice-50">
              {t('title')}
            </h2>
            <p className="mt-2 max-w-md text-stone-200">{t('body')}</p>
          </div>
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {DALA_PERSONS.map((count) => (
              <li key={count}>
                <Link
                  href={`${Routes.category('dala')}?persons=${String(count)}`}
                  className="group flex aspect-square flex-col items-center justify-center rounded-full border-2 border-dashed border-turmeric-400/70 bg-earth-800 text-rice-50 transition-colors duration-200 ease-calm hover:border-solid hover:border-turmeric-300 hover:bg-clay-700"
                >
                  <span className="font-display text-3xl leading-none font-semibold tabular sm:text-4xl">
                    {t('chip', { count })}
                  </span>
                  <span className="mt-1 text-sm text-turmeric-200">{t('unit')}</span>
                  <span className="sr-only">{t('chipSuffix')}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
