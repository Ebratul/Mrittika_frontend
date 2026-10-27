import {
  ArrowSquareOutIcon,
  CalendarCheckIcon,
  EnvelopeIcon,
  MapPinIcon,
  PhoneIcon,
  WhatsappLogoIcon,
} from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';

import { buttonClasses } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import type { DeliveryZone, OrderingSettings } from '@/lib/api/content';
import type { BusinessProfile } from '@/lib/api/public';
import { safeExternalUrl, telHref, whatsappHref } from '@/lib/contact';
import { Routes } from '@/lib/routes';

interface ContactContentProps {
  profile: BusinessProfile | null;
  zones: readonly DeliveryZone[];
  ordering: OrderingSettings;
}

const card = 'flex flex-col gap-2 rounded-md border border-line bg-surface p-6';
const cardIcon = 'size-9 text-primary';

export function ContactContent({ profile, zones, ordering }: ContactContentProps) {
  const t = useTranslations('contactPage');
  const phones = profile?.phones ?? [];
  const whatsapp = profile?.whatsapp ?? null;
  const mapUrl = safeExternalUrl(profile?.mapUrl);
  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
      <div className="flex flex-col gap-4 lg:col-span-7">
        {phones.length === 0 && !whatsapp ? (
          <p className="rounded-md border border-dashed border-line-strong bg-rice-100 px-5 py-6 font-medium text-rice-800">
            {t('noPhone')}
          </p>
        ) : null}
        {phones.length > 0 ? (
          <section className={card} aria-labelledby="call-title">
            <PhoneIcon aria-hidden weight="duotone" className={cardIcon} />
            <h2 id="call-title" className="text-xl font-semibold text-ink">
              {t('callTitle')}
            </h2>
            <ul className="flex flex-wrap gap-3">
              {phones.map((phone) => (
                <li key={phone}>
                  <a href={telHref(phone)} className={buttonClasses('primary', 'lg', 'tabular')}>
                    {phone}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {whatsapp ? (
          <section className={card} aria-labelledby="whatsapp-title">
            <WhatsappLogoIcon aria-hidden weight="duotone" className="size-9 text-success" />
            <h2 id="whatsapp-title" className="text-xl font-semibold text-ink">
              {t('whatsappTitle')}
            </h2>
            <p className="text-ink-muted">{t('whatsappBody')}</p>
            <a
              href={whatsappHref(whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses('secondary', 'lg', 'self-start tabular')}
            >
              {whatsapp}
            </a>
          </section>
        ) : null}
        <div className="grid gap-4 sm:grid-cols-2">
          {profile ? (
            <section className={card} aria-labelledby="address-title">
              <MapPinIcon aria-hidden weight="duotone" className={cardIcon} />
              <h2 id="address-title" className="text-xl font-semibold text-ink">
                {t('addressTitle')}
              </h2>
              <address className="text-ink not-italic">{profile.address}</address>
              {mapUrl ? (
                <a
                  href={mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline"
                >
                  {t('mapOpen')}
                  <ArrowSquareOutIcon aria-hidden weight="duotone" className="size-5" />
                </a>
              ) : null}
            </section>
          ) : null}
          {profile?.email ? (
            <section className={card} aria-labelledby="email-title">
              <EnvelopeIcon aria-hidden weight="duotone" className={cardIcon} />
              <h2 id="email-title" className="text-xl font-semibold text-ink">
                {t('emailTitle')}
              </h2>
              <a href={`mailto:${profile.email}`} className="font-semibold break-all text-primary">
                {profile.email}
              </a>
            </section>
          ) : null}
        </div>
      </div>

      <aside className="flex flex-col gap-6 lg:col-span-5">
        <section aria-labelledby="ordering-title" className="rounded-md bg-tint p-6">
          <h2 id="ordering-title" className="text-xl font-semibold text-ink">
            {t('orderingTitle')}
          </h2>
          <ul className="mt-3 flex flex-col gap-2 text-ink">
            {ordering.minLeadHours ? (
              <li>{t('leadTime', { hours: ordering.minLeadHours })}</li>
            ) : null}
            {ordering.sameDayAllowed === null ? null : (
              <li>{ordering.sameDayAllowed ? t('sameDayYes') : t('sameDayNo')}</li>
            )}
            <li className="font-semibold">{t('deliveryCharge')}</li>
          </ul>
          {zones.length > 0 ? (
            <>
              <h3 className="mt-5 font-semibold text-ink">{t('zonesTitle')}</h3>
              <ul className="mt-2 flex flex-wrap gap-2">
                {zones.map((zone) => (
                  <li
                    key={zone.id}
                    className="rounded-sm border border-line bg-surface px-3 py-1 text-sm"
                  >
                    {zone.name}
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </section>
        <section
          aria-labelledby="booking-title"
          className="rounded-md border border-line bg-surface p-6"
        >
          <CalendarCheckIcon aria-hidden weight="duotone" className={cardIcon} />
          <h2 id="booking-title" className="mt-2 text-xl font-semibold text-ink">
            {t('bookingTitle')}
          </h2>
          <p className="mt-1 text-ink-muted">{t('bookingBody')}</p>
          <Link href={Routes.programMenu} className={buttonClasses('secondary', 'md', 'mt-4')}>
            {t('booking')}
          </Link>
        </section>
      </aside>
    </div>
  );
}
