import 'server-only';

import type { Locale } from '@/i18n/routing';

import { CacheTag } from './cache-tags';
import { ApiError, unwrap } from './errors';
import { serverApi } from './server';

/** The API accepts only these page sizes for paginated lists. */
export const REVIEWS_PAGE_SIZE = 9;
const HOME_PRODUCTS_PAGE_SIZE = 12;

/** A missing page or album is a 404 for the visitor, not a server error. */
/**
 * Secondary content must not take a page down (or fail a build that runs without the API): the section is left
 * empty and logged, and the next revalidation fills it in.
 */
export async function orFallback<T>(load: Promise<T>, fallback: T, section: string): Promise<T> {
  try {
    return await load;
  } catch (error) {
    console.error(`${section} unavailable:`, String(error));
    return fallback;
  }
}

export const UNKNOWN_ORDERING: OrderingSettings = { minLeadHours: null, sameDayAllowed: null };

async function orNull<T>(load: () => Promise<T>): Promise<T | null> {
  try {
    return await load();
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function getHeroSlides(locale: Locale) {
  return unwrap(
    await serverApi([CacheTag.Content]).GET('/api/v1/hero-slides', {
      params: { query: { locale } },
    }),
  );
}
export type HeroSlide = Awaited<ReturnType<typeof getHeroSlides>>[number];

export async function getContentPage(slug: string, locale: Locale) {
  return orNull(async () =>
    unwrap(
      await serverApi([CacheTag.Content]).GET('/api/v1/pages/{slug}', {
        params: { path: { slug }, query: { locale } },
      }),
    ),
  );
}
export type ContentPage = NonNullable<Awaited<ReturnType<typeof getContentPage>>>;

export async function getGalleryAlbums(locale: Locale) {
  return unwrap(
    await serverApi([CacheTag.Content]).GET('/api/v1/gallery/albums', {
      params: { query: { locale } },
    }),
  );
}
export type GalleryAlbumSummary = Awaited<ReturnType<typeof getGalleryAlbums>>[number];

export async function getGalleryAlbum(slug: string, locale: Locale) {
  return orNull(async () =>
    unwrap(
      await serverApi([CacheTag.Content]).GET('/api/v1/gallery/albums/{slug}', {
        params: { path: { slug }, query: { locale } },
      }),
    ),
  );
}
export type GalleryAlbum = NonNullable<Awaited<ReturnType<typeof getGalleryAlbum>>>;
export type GalleryImage = GalleryAlbum['images'][number];

export async function getReviews(page: number, locale: Locale) {
  return unwrap(
    await serverApi([CacheTag.Content]).GET('/api/v1/reviews', {
      params: { query: { page, pageSize: REVIEWS_PAGE_SIZE, locale } },
    }),
  );
}
export type ReviewPage = Awaited<ReturnType<typeof getReviews>>;
export type Review = ReviewPage['data'][number];
export type ReviewSummary = ReviewPage['summary'];

export async function getDeliveryZones(locale: Locale) {
  return unwrap(
    await serverApi([CacheTag.Settings]).GET('/api/v1/delivery-zones', {
      params: { query: { locale } },
    }),
  );
}
export type DeliveryZone = Awaited<ReturnType<typeof getDeliveryZones>>[number];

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
    await serverApi([CacheTag.Menus]).GET('/api/v1/set-menus', {
      params: { query: { locale } },
    }),
  );
}
export type SetMenu = Awaited<ReturnType<typeof getSetMenus>>[number];

async function listProducts(locale: Locale, filter: { isHot?: 'true'; isFeatured?: 'true' }) {
  return unwrap(
    await serverApi([CacheTag.Products]).GET('/api/v1/products', {
      params: { query: { locale, pageSize: HOME_PRODUCTS_PAGE_SIZE, ...filter } },
    }),
  ).data;
}
export type ProductSummary = Awaited<ReturnType<typeof listProducts>>[number];

/** Featured dishes first, then HOT ones not already shown; the owner flags both in the admin. */
export async function getHomeProducts(locale: Locale): Promise<ProductSummary[]> {
  const [featured, hot] = await Promise.all([
    listProducts(locale, { isFeatured: 'true' }),
    listProducts(locale, { isHot: 'true' }),
  ]);
  const seen = new Set(featured.map((product) => product.id));
  return [...featured, ...hot.filter((product) => !seen.has(product.id))];
}

/** The settings the site uses; the API sends a loose key → value map, so each value is checked here. */
export interface OrderingSettings {
  minLeadHours: number | null;
  sameDayAllowed: boolean | null;
}

export async function getOrderingSettings(): Promise<OrderingSettings> {
  const settings = unwrap(await serverApi([CacheTag.Settings]).GET('/api/v1/site-settings'));
  const lead = settings['order.minLeadHours'];
  const sameDay = settings['order.sameDayAllowed'];
  return {
    minLeadHours: typeof lead === 'number' && Number.isInteger(lead) && lead > 0 ? lead : null,
    sameDayAllowed: typeof sameDay === 'boolean' ? sameDay : null,
  };
}
