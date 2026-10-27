import { EnvelopeIcon, MapPinIcon, PhoneIcon, TruckIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import type { BusinessProfile, Category } from '@/lib/api/public';
import { safeExternalUrl, telHref } from '@/lib/contact';
import { Routes } from '@/lib/routes';

import { AlpanaDivider } from './alpana-divider';
import { AlpanaRosette } from './alpana-rosette';
import { BrandMark } from './brand-mark';
import { SocialLinks } from './social-links';

const heading =
  'mb-2 flex items-center gap-2.5 font-display text-lg font-semibold text-rice-50 before:size-1.5 before:shrink-0 before:rotate-45 before:bg-turmeric-400';
const link =
  'inline-flex min-h-11 items-center transition-colors pointer-fine:min-h-9 duration-200 ease-calm hover:text-turmeric-300 before:h-px before:w-0 before:shrink-0 before:bg-turmeric-400 before:transition-[width,margin] before:duration-200 before:ease-calm hover:before:mr-2 hover:before:w-3';
const contactLink =
  'inline-flex min-h-11 items-center gap-3 transition-colors pointer-fine:min-h-10 duration-200 ease-calm hover:text-turmeric-300';
const legalLink =
  'inline-flex min-h-11 items-center transition-colors duration-200 ease-calm hover:text-turmeric-300';
const iconTile =
  'flex size-9 shrink-0 items-center justify-center rounded-sm bg-earth-800 text-turmeric-400 ring-1 ring-earth-700';

interface SiteFooterProps {
  profile: BusinessProfile | null;
  categories: readonly Category[];
  year: number;
}

export function SiteFooter({ profile, categories, year }: SiteFooterProps) {
  const t = useTranslations('footer');
  const mapUrl = safeExternalUrl(profile?.mapUrl);
  const nav = useTranslations('nav');
  const header = useTranslations('header');
  return (
    <footer className="text-stone-200">
      <div aria-hidden className="scallop-edge text-earth-900" />
      <div className="paper-grain relative overflow-hidden bg-earth-900">
        {/* The brand name, large and faint, anchors the bottom corner the way a stamp signs a printed menu. */}
        <span
          aria-hidden
          className="pointer-events-none absolute right-4 bottom-0 translate-y-[22%] font-display text-[clamp(4.5rem,11vw,9rem)] leading-none font-semibold text-earth-800/80 select-none"
        >
          {header('brand')}
        </span>
        <AlpanaRosette className="pointer-events-none absolute -top-24 -left-24 size-72 text-turmeric-500/10" />

        <div className="relative mx-auto max-w-7xl px-4 pt-6 sm:px-6">
          <AlpanaDivider className="opacity-80 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]" />
        </div>

        <div className="relative mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 md:grid-cols-[1.2fr_1.5fr_1fr] lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto_auto] lg:gap-12 lg:py-10">
          <div className="flex flex-col gap-4">
            <p className="flex items-center gap-3">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-md bg-rice-50 ring-4 ring-earth-800">
                <BrandMark />
              </span>
              <span className="flex flex-col">
                <span className="font-display text-2xl leading-tight font-semibold text-rice-50">
                  {header('brand')}
                </span>
                <span className="text-sm text-turmeric-300">{header('brandTagline')}</span>
              </span>
            </p>
            {profile?.tagline ? <p className="max-w-xs">{profile.tagline}</p> : null}
            <p className="flex max-w-sm items-start gap-3 rounded-md border border-earth-700 bg-earth-800/60 px-3.5 py-3 text-sm">
              <TruckIcon
                aria-hidden
                weight="duotone"
                className="mt-0.5 size-5 shrink-0 text-turmeric-400"
              />
              {t('deliveryNote')}
            </p>
            {profile ? <SocialLinks social={profile.social} /> : null}
          </div>

          <nav aria-labelledby="footer-categories">
            <h2 id="footer-categories" className={heading}>
              {t('categories')}
            </h2>
            <ul className="grid grid-cols-2 gap-x-6 lg:grid-cols-3">
              {categories.map((category) => (
                <li key={category.id}>
                  <Link href={Routes.category(category.slug)} className={link}>
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-labelledby="footer-links">
            <h2 id="footer-links" className={heading}>
              {t('links')}
            </h2>
            <ul>
              <li>
                <Link href={Routes.track} className={link}>
                  {t('track')}
                </Link>
              </li>
              <li>
                <Link href={Routes.about} className={link}>
                  {nav('about')}
                </Link>
              </li>
              <li>
                <Link href={Routes.gallery} className={link}>
                  {nav('gallery')}
                </Link>
              </li>
              <li>
                <Link href={Routes.reviews} className={link}>
                  {nav('reviews')}
                </Link>
              </li>
            </ul>
          </nav>

          {profile ? (
            <address
              className="not-italic md:col-span-3 lg:col-span-1"
              aria-labelledby="footer-contact"
            >
              <h2 id="footer-contact" className={heading}>
                {t('contact')}
              </h2>
              <ul className="flex flex-col gap-1">
                <li>
                  {mapUrl ? (
                    <a
                      href={mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={contactLink}
                    >
                      <span className={iconTile}>
                        <MapPinIcon aria-hidden weight="duotone" className="size-5" />
                      </span>
                      {profile.address}
                    </a>
                  ) : (
                    <span className="flex min-h-11 items-center gap-3">
                      <span className={iconTile}>
                        <MapPinIcon aria-hidden weight="duotone" className="size-5" />
                      </span>
                      {profile.address}
                    </span>
                  )}
                </li>
                {profile.phones.map((phone) => (
                  <li key={phone}>
                    <a href={telHref(phone)} className={`${contactLink} tabular`}>
                      <span className={iconTile}>
                        <PhoneIcon aria-hidden weight="duotone" className="size-5" />
                      </span>
                      {phone}
                    </a>
                  </li>
                ))}
                {profile.email ? (
                  <li>
                    <a href={`mailto:${profile.email}`} className={`${contactLink} break-all`}>
                      <span className={iconTile}>
                        <EnvelopeIcon aria-hidden weight="duotone" className="size-5" />
                      </span>
                      {profile.email}
                    </a>
                  </li>
                ) : null}
              </ul>
            </address>
          ) : null}
        </div>

        <div className="relative border-t border-earth-700/80">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 px-4 py-1.5 text-sm text-stone-300 sm:px-6">
            <p className="py-2.5">{t('rights', { year })}</p>
            <ul className="flex items-center gap-4">
              <li className="flex items-center gap-4 before:size-1 before:rotate-45 before:bg-turmeric-400">
                <Link href={Routes.policy} className={legalLink}>
                  {t('policy')}
                </Link>
              </li>
              <li className="flex items-center gap-4 before:size-1 before:rotate-45 before:bg-turmeric-400">
                <Link href={Routes.terms} className={legalLink}>
                  {t('terms')}
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
