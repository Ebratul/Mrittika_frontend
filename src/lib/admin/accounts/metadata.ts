import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { staticLocale } from '@/i18n/static-locale';
import type { NavItemId } from '@/lib/admin/nav';

/** generateMetadata for an accounts page: its title is its menu label, never indexed. */
export function accountsMetadata(id: NavItemId) {
  return async ({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> => {
    const locale = staticLocale((await params).locale);
    const t = await getTranslations({ locale, namespace: 'adminShell.nav' });
    return { title: t(id), robots: { index: false, follow: false } };
  };
}

const DAY = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

/** A `?date=` value when it is a calendar day, otherwise null (the screen then opens today). */
export function dayParam(value: string | string[] | undefined): string | null {
  return typeof value === 'string' && DAY.test(value) ? value : null;
}

export function monthParam(value: string | string[] | undefined): string | null {
  return typeof value === 'string' && MONTH.test(value) ? value : null;
}
