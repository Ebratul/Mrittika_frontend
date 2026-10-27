'use client';

import { useLocale, useTranslations } from 'next-intl';

import { Link, usePathname } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';

/** Same page in the other language. The visible label is short; the hidden text completes the link's name. */
export function LanguageSwitcher({ className }: { className?: string }) {
  const t = useTranslations('header');
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const other: Locale = locale === 'bn' ? 'en' : 'bn';
  return (
    <Link href={pathname} locale={other} hrefLang={other} className={className}>
      <span lang={other}>{t('otherLanguage')}</span>
      <span className="sr-only">{t('switchLanguage')}</span>
    </Link>
  );
}
