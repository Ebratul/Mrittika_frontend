import { MapPinIcon, TruckIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';

import type { DeliveryZone } from '@/lib/api/content';

/** The delivery charge is never taken at checkout (business rules §2.1); this says so before anyone orders. */
export function DeliveryNote({ zones }: { zones: readonly DeliveryZone[] }) {
  const t = useTranslations('home.delivery');
  return (
    <section
      aria-labelledby="delivery-title"
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-16"
    >
      <div className="grid gap-6 rounded-md border border-dashed border-line-strong bg-surface p-6 sm:p-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
        <div>
          <h2
            id="delivery-title"
            className="flex items-center gap-3 text-2xl font-semibold text-ink"
          >
            <TruckIcon aria-hidden weight="duotone" className="size-8 shrink-0 text-primary" />
            {t('title')}
          </h2>
          <p className="mt-4 rounded-sm bg-turmeric-50 px-4 py-3 font-semibold text-ink">
            {t('charge')}
          </p>
          <p className="mt-3 text-ink-muted">{t('body')}</p>
        </div>
        {zones.length > 0 ? (
          <ul aria-label={t('zones')} className="flex flex-wrap content-start gap-2">
            {zones.map((zone) => (
              <li
                key={zone.id}
                className="inline-flex items-center gap-1.5 rounded-sm border border-line bg-page px-3 py-1.5 text-sm text-ink"
              >
                <MapPinIcon aria-hidden weight="duotone" className="size-4 text-primary" />
                {zone.name}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
