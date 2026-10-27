import type { Icon } from '@phosphor-icons/react';
import {
  CalendarCheckIcon,
  CheckIcon,
  EnvelopeIcon,
  MapPinIcon,
  NavigationArrowIcon,
  PhoneIcon,
  WhatsappLogoIcon,
} from '@phosphor-icons/react/ssr';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { AlpanaDivider } from '@/components/site/alpana-divider';
import { BrandMark } from '@/components/site/brand-mark';
import { SocialLinks } from '@/components/site/social-links';
import { PlaceholderImage } from '@/components/ui/placeholder-image';
import { Link } from '@/i18n/navigation';
import type { BusinessProfile } from '@/lib/api/public';
import { safeExternalUrl, telHref, whatsappHref } from '@/lib/contact';
import { Routes } from '@/lib/routes';

import { QrCode } from './qr-code';
import { VCardDownload } from './vcard-download';

const action =
  'flex min-h-16 flex-col items-center justify-center gap-1 rounded-md border border-line bg-surface px-2 py-2 text-sm font-semibold text-ink transition-colors duration-200 ease-calm hover:border-primary hover:text-primary';

function Action({
  href,
  icon: ActionIcon,
  label,
  external,
}: {
  href: string;
  icon: Icon;
  label: string;
  external?: boolean;
}) {
  const content = (
    <>
      <ActionIcon aria-hidden weight="duotone" className="size-6 text-primary" />
      {label}
    </>
  );
  if (href.startsWith('/')) {
    return (
      <Link href={href} className={action}>
        {content}
      </Link>
    );
  }
  return (
    <a
      href={href}
      className={action}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {content}
    </a>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col border-b border-line py-3 last:border-b-0">
      <dt className="text-sm text-ink-muted">{label}</dt>
      <dd className="font-semibold text-ink">{children}</dd>
    </div>
  );
}

const SERVICES = ['serviceDala', 'serviceProgram', 'serviceSetMenu', 'serviceCustom'] as const;

export function BusinessCard({ profile, siteUrl }: { profile: BusinessProfile; siteUrl: string }) {
  const t = useTranslations('businessCard');
  const phone = profile.phones[0] ?? null;
  const mapUrl = safeExternalUrl(profile.mapUrl);
  const photoUrl = profile.photoUrl;
  return (
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
      <article className="overflow-hidden rounded-md border border-line bg-surface shadow-overlay lg:col-span-7">
        <div className="paper-grain relative flex items-center gap-4 bg-earth-900 px-6 py-5 text-rice-50">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-md bg-rice-50">
            <BrandMark />
          </span>
          <div>
            <h2 className="text-2xl font-semibold text-rice-50">{profile.name}</h2>
            {profile.tagline ? <p className="text-turmeric-200">{profile.tagline}</p> : null}
          </div>
        </div>
        <AlpanaDivider />
        <div className="grid gap-6 p-6 sm:grid-cols-[10rem_1fr]">
          {photoUrl ? (
            <Image
              src={photoUrl}
              width={400}
              height={500}
              alt={t('photo')}
              sizes="160px"
              className="aspect-[4/5] w-full rounded-md object-cover"
            />
          ) : (
            <PlaceholderImage className="aspect-[4/5]" />
          )}
          <div className="flex flex-col gap-3">
            <p className="flex items-start gap-2 text-ink">
              <MapPinIcon
                aria-hidden
                weight="duotone"
                className="mt-1 size-5 shrink-0 text-primary"
              />
              {profile.address}
            </p>
            {phone ? null : (
              <p className="rounded-sm border border-dashed border-line-strong bg-rice-100 px-3 py-2 text-sm font-medium text-rice-800">
                {t('noPhone')}
              </p>
            )}
            <h3 className="mt-2 text-sm font-semibold text-primary">{t('servicesTitle')}</h3>
            <ul className="flex flex-col gap-1.5">
              {SERVICES.map((key) => (
                <li key={key} className="flex items-center gap-2 text-ink">
                  <CheckIcon aria-hidden weight="bold" className="size-4 text-success" />
                  {t(key)}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 border-t border-line bg-page p-4 sm:grid-cols-5">
          {phone ? <Action href={telHref(phone)} icon={PhoneIcon} label={t('call')} /> : null}
          {profile.whatsapp ? (
            <Action
              href={whatsappHref(profile.whatsapp)}
              icon={WhatsappLogoIcon}
              label={t('whatsapp')}
              external
            />
          ) : null}
          {mapUrl ? (
            <Action href={mapUrl} icon={NavigationArrowIcon} label={t('directions')} external />
          ) : null}
          {profile.email ? (
            <Action href={`mailto:${profile.email}`} icon={EnvelopeIcon} label={t('email')} />
          ) : null}
          <Action href={Routes.programMenu} icon={CalendarCheckIcon} label={t('booking')} />
        </div>
      </article>

      <aside className="flex flex-col gap-6 lg:col-span-5">
        <section
          aria-labelledby="qr-title"
          className="flex flex-col items-start gap-4 rounded-md bg-tint p-6 sm:flex-row sm:items-center"
        >
          <QrCode
            value={siteUrl}
            label={t('qrLabel', { url: siteUrl })}
            className="size-40 shrink-0 rounded-sm"
          />
          <div>
            <h2 id="qr-title" className="text-xl font-semibold text-ink">
              {t('qrTitle')}
            </h2>
            <p className="mt-1 text-ink-muted">{t('qrBody')}</p>
          </div>
        </section>
        <section
          aria-labelledby="save-title"
          className="rounded-md border border-line bg-surface p-6"
        >
          <h2 id="save-title" className="sr-only">
            {t('saveContact')}
          </h2>
          <VCardDownload
            label={t('saveContact')}
            fileName="mrittika-catering.vcf"
            contact={{
              name: profile.name,
              alternateName: profile.name === profile.nameEn ? profile.nameBn : profile.nameEn,
              phones: profile.phones,
              whatsapp: profile.whatsapp ?? null,
              email: profile.email ?? null,
              address: profile.address,
              url: siteUrl,
              note: profile.tagline,
            }}
          />
          <p className="mt-3 text-sm text-ink-muted">{t('saveContactHint')}</p>
        </section>
        <section
          aria-labelledby="details-title"
          className="rounded-md border border-line bg-surface p-6"
        >
          <h2 id="details-title" className="text-xl font-semibold text-ink">
            {t('contactTitle')}
          </h2>
          <dl className="mt-2">
            {profile.phones.map((number) => (
              <Detail key={number} label={t('phoneLabel')}>
                <a href={telHref(number)} className="tabular hover:text-primary">
                  {number}
                </a>
              </Detail>
            ))}
            {profile.whatsapp ? (
              <Detail label={t('whatsappLabel')}>
                <span className="tabular">{profile.whatsapp}</span>
              </Detail>
            ) : null}
            {profile.email ? (
              <Detail label={t('emailLabel')}>
                <span className="break-all">{profile.email}</span>
              </Detail>
            ) : null}
            <Detail label={t('addressLabel')}>{profile.address}</Detail>
          </dl>
          {Object.keys(profile.social).length > 0 ? (
            <>
              <h3 className="mt-5 text-sm font-semibold text-primary">{t('socialTitle')}</h3>
              <div className="mt-1 text-ink">
                <SocialLinks social={profile.social} />
              </div>
            </>
          ) : null}
        </section>
      </aside>
    </div>
  );
}
