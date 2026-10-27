import type { Locale } from '@/i18n/routing';
import { LOCALES } from '@/i18n/routing';
import { Routes } from '@/lib/routes';

export const CONTACT_PATH = '/contact';

/** The pages this site wants indexed; the sitemap lists each in both languages. */
export const INDEXED_PATHS = [
  Routes.home,
  Routes.about,
  Routes.businessCard,
  Routes.gallery,
  Routes.reviews,
  CONTACT_PATH,
  Routes.policy,
  Routes.terms,
] as const;

export function siteUrl(): URL {
  return new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000');
}

/** `/bn`, `/en/about`: the path as it is served, with the locale prefix and no trailing slash. */
export function localizedPath(locale: Locale, path: string): string {
  return path === '/' ? `/${locale}` : `/${locale}${path}`;
}

export function absoluteUrl(locale: Locale, path: string): string {
  return new URL(localizedPath(locale, path), siteUrl()).toString();
}

/** hreflang map for one page: every locale, plus x-default on Bangla, the language most visitors read. */
export function languageAlternates(path: string, toUrl = localizedPath): Record<string, string> {
  return Object.fromEntries([
    ...LOCALES.map((locale) => [locale, toUrl(locale, path)] as const),
    ['x-default', toUrl('bn', path)] as const,
  ]);
}
