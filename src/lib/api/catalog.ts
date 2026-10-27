import 'server-only';

import type { Locale } from '@/i18n/routing';
import type { ShopFilters } from '@/lib/shop-filters';
import { toProductQuery } from '@/lib/shop-filters';

import { CacheTag } from './cache-tags';
import { ApiError, unwrap } from './errors';
import { serverApi } from './server';

/** A missing record is a 404 page, not an error page; the caller turns null into notFound(). */
async function orNull<T>(load: () => Promise<T>): Promise<T | null> {
  try {
    return await load();
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function getProducts(
  locale: Locale,
  filters: ShopFilters,
  scope: { category?: string } = {},
) {
  return unwrap(
    await serverApi([CacheTag.Products]).GET('/api/v1/products', {
      params: { query: { locale, ...toProductQuery(filters), ...scope } },
    }),
  );
}
export type ProductPage = Awaited<ReturnType<typeof getProducts>>;
export type ProductSummary = ProductPage['data'][number];

export function getProduct(locale: Locale, slug: string) {
  return orNull(async () =>
    unwrap(
      await serverApi([CacheTag.Products, `product:${slug}`]).GET('/api/v1/products/{slug}', {
        params: { path: { slug }, query: { locale } },
      }),
    ),
  );
}
export type ProductDetail = NonNullable<Awaited<ReturnType<typeof getProduct>>>;
export type ProductVariant = ProductDetail['variants'][number];
export type ProductImage = ProductDetail['images'][number];

export async function getProgramMenus(locale: Locale) {
  return unwrap(
    await serverApi([CacheTag.Menus]).GET('/api/v1/program-menus', {
      params: { query: { locale } },
    }),
  );
}
export type ProgramMenu = Awaited<ReturnType<typeof getProgramMenus>>[number];

export async function getSetMenus(locale: Locale) {
  return unwrap(
    await serverApi([CacheTag.Menus]).GET('/api/v1/set-menus', { params: { query: { locale } } }),
  );
}
export type SetMenu = Awaited<ReturnType<typeof getSetMenus>>[number];

export function getSetMenu(locale: Locale, slug: string) {
  return orNull(async () =>
    unwrap(
      await serverApi([CacheTag.Menus]).GET('/api/v1/set-menus/{slug}', {
        params: { path: { slug }, query: { locale } },
      }),
    ),
  );
}
