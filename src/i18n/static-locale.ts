import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';

import { isLocale, type Locale } from './routing';

/**
 * Validates the [locale] segment and lets next-intl render the page statically. setRequestLocale is deprecated
 * in favour of next/root-params, which Next 16.4 still keeps behind experimental.rootParams.
 */
export function staticLocale(segment: string): Locale {
  if (!isLocale(segment)) notFound();
  // eslint-disable-next-line @typescript-eslint/no-deprecated
  setRequestLocale(segment);
  return segment;
}
