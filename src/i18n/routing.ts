import { defineRouting } from 'next-intl/routing';

export const LOCALES = ['bn', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

/** Bangla first: most customers order in Bangla, and `/` should answer them without a redirect loop. */
export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: 'bn',
  localePrefix: 'always',
});

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}
