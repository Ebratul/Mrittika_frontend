import type { Icon } from '@phosphor-icons/react';
import {
  BriefcaseIcon,
  ClockCountdownIcon,
  ConfettiIcon,
  HandsClappingIcon,
  NotePencilIcon,
  SparkleIcon,
} from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';

const EVENTS: readonly { key: 'wedding' | 'corporate' | 'homeParty'; icon: Icon }[] = [
  { key: 'wedding', icon: HandsClappingIcon },
  { key: 'corporate', icon: BriefcaseIcon },
  { key: 'homeParty', icon: ConfettiIcon },
];
const KITCHEN: readonly { key: 'hygiene' | 'onTime' | 'customMenu'; icon: Icon }[] = [
  { key: 'hygiene', icon: SparkleIcon },
  { key: 'onTime', icon: ClockCountdownIcon },
  { key: 'customMenu', icon: NotePencilIcon },
];

/**
 * Two different shapes for two different things: the occasions run as a staggered column beside the headline,
 * the kitchen habits as a numbered list on a dark panel.
 */
export function WhyUs() {
  const t = useTranslations('home.whyUs');
  return (
    <section aria-labelledby="why-title" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <h2 id="why-title" className="text-3xl font-semibold text-ink sm:text-4xl">
            {t('title')}
          </h2>
          <h3 className="mt-8 text-sm font-semibold tracking-wide text-primary">
            {t('eventsTitle')}
          </h3>
          <ul className="mt-4 flex flex-col gap-6">
            {EVENTS.map(({ key, icon: EventIcon }, index) => (
              <li
                key={key}
                className={
                  index === 1
                    ? 'flex gap-4 sm:ml-10'
                    : index === 2
                      ? 'flex gap-4 sm:ml-20'
                      : 'flex gap-4'
                }
              >
                <EventIcon aria-hidden weight="duotone" className="size-10 shrink-0 text-primary" />
                <div>
                  <p className="text-lg font-semibold text-ink">{t(key)}</p>
                  <p className="text-ink-muted">{t(`${key}Body`)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="paper-grain relative rounded-md bg-earth-900 p-6 text-rice-50 sm:p-10 lg:col-span-7 lg:mt-16">
          <h3 className="text-2xl font-semibold text-rice-50">{t('kitchenTitle')}</h3>
          <ol className="mt-6 flex flex-col divide-y divide-earth-700">
            {KITCHEN.map(({ key, icon: KitchenIcon }, index) => (
              <li key={key} className="flex gap-5 py-5 first:pt-0 last:pb-0">
                <span className="font-display text-4xl leading-none text-turmeric-400 tabular">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="flex-1">
                  <p className="flex items-center gap-2 text-lg font-semibold">
                    <KitchenIcon
                      aria-hidden
                      weight="duotone"
                      className="size-6 text-turmeric-300"
                    />
                    {t(key)}
                  </p>
                  <p className="mt-1 text-stone-200">{t(`${key}Body`)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
