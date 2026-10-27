import type { Locale } from '@/i18n/routing';

const TIME_ZONE = 'Asia/Dhaka';
const TAG: Record<Locale, string> = { bn: 'bn-BD', en: 'en-GB' };

/** "২৮ অক্টোবর ২০২৬" / "28 October 2026", always on Dhaka time whatever the browser's zone. */
export function formatDate(iso: string | Date, locale: Locale): string {
  return new Intl.DateTimeFormat(TAG[locale], { timeZone: TIME_ZONE, dateStyle: 'long' }).format(
    new Date(iso),
  );
}

export function formatDateTime(iso: string | Date, locale: Locale): string {
  return new Intl.DateTimeFormat(TAG[locale], {
    timeZone: TIME_ZONE,
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso));
}
