import 'server-only';

import type { Locale } from '@/i18n/routing';

import { CacheTag } from './cache-tags';
import { unwrap } from './errors';
import { serverApi } from './server';

export async function getBusinessProfile(locale: Locale) {
  return unwrap(
    await serverApi([CacheTag.Settings]).GET('/api/v1/business-profile', {
      params: { query: { locale } },
    }),
  );
}
export type BusinessProfile = Awaited<ReturnType<typeof getBusinessProfile>>;

export async function getCategories(locale: Locale) {
  return unwrap(
    await serverApi([CacheTag.Categories]).GET('/api/v1/categories', {
      params: { query: { locale } },
    }),
  );
}
export type Category = Awaited<ReturnType<typeof getCategories>>[number];

/**
 * The header and footer must still render when the API is unreachable (a deploy before the API is up, or a
 * build without it); the page itself decides how to fail.
 */
export async function getShellData(
  locale: Locale,
): Promise<{ profile: BusinessProfile | null; categories: Category[] }> {
  const [profile, categories] = await Promise.allSettled([
    getBusinessProfile(locale),
    getCategories(locale),
  ]);
  for (const result of [profile, categories]) {
    if (result.status === 'rejected')
      console.error('shell data unavailable:', String(result.reason));
  }
  return {
    profile: profile.status === 'fulfilled' ? profile.value : null,
    categories: categories.status === 'fulfilled' ? categories.value : [],
  };
}
