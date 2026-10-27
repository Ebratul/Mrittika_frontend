import { useTranslations } from 'next-intl';

import { AlpanaDivider } from '@/components/site/alpana-divider';
import { buttonClasses } from '@/components/ui/button';
import { PriceText } from '@/components/ui/price-text';
import { Link } from '@/i18n/navigation';
import type { ProgramMenu } from '@/lib/api/content';
import { toPaisa } from '@/lib/format';
import { Routes } from '@/lib/routes';

/** The tiers laid out like a printed menu: a double rule, dotted leaders to the price, items under each. */
export function ProgramMenuCard({ tiers }: { tiers: readonly ProgramMenu[] }) {
  const t = useTranslations('home.program');
  if (tiers.length === 0) return null;
  return (
    <section
      aria-labelledby="program-title"
      className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20"
    >
      <div className="paper-grain relative rounded-md border-4 border-double border-clay-300 bg-surface px-5 py-10 sm:px-10 lg:px-14">
        <header className="flex flex-col items-center text-center">
          <p className="text-sm font-semibold text-primary">{t('eyebrow')}</p>
          <h2 id="program-title" className="mt-2 text-4xl font-semibold text-ink sm:text-5xl">
            {t('title')}
          </h2>
          <p className="mt-3 max-w-2xl text-ink-muted">{t('body')}</p>
          <AlpanaDivider className="mt-6 max-w-xs" />
        </header>
        <ol className="mt-10 grid gap-10 lg:grid-cols-3 lg:gap-0 lg:divide-x lg:divide-dashed lg:divide-line-strong">
          {tiers.map((tier) => (
            <li key={tier.id} className="flex flex-col lg:px-8">
              <div className="flex items-baseline gap-3">
                <h3 className="text-2xl font-semibold text-ink">{tier.name}</h3>
                <span
                  aria-hidden
                  className="mb-1.5 flex-1 border-b-2 border-dotted border-line-strong"
                />
                <span className="flex flex-col items-end">
                  <PriceText paisa={toPaisa(tier.perHeadPrice)} className="text-xl" />
                  <span className="text-xs text-ink-muted">{t('perHead')}</span>
                </span>
              </div>
              <p className="mt-1 text-sm font-semibold text-success">
                {t('minGuests', { count: tier.minGuests })}
              </p>
              {tier.description ? <p className="mt-3 text-ink-muted">{tier.description}</p> : null}
              <ul className="mt-4 flex flex-col gap-2">
                {tier.items.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start gap-3 before:mt-2.5 before:size-1.5 before:shrink-0 before:rotate-45 before:bg-accent"
                  >
                    {item.name}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <div className="mt-10 flex justify-center">
          <Link href={Routes.programMenu} className={buttonClasses('primary', 'lg')}>
            {t('cta')}
          </Link>
        </div>
      </div>
    </section>
  );
}
