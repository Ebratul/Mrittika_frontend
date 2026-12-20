/**
 * Listing state lives in the URL, so a filtered page can be shared and the back button undoes a change. Parsing
 * is forgiving: an unknown or malformed value falls back to its default instead of failing the page.
 */
export const PAGE_SIZES = [9, 12, 18, 24] as const;
export const SORTS = ['default', 'price_asc', 'price_desc', 'newest', 'popular'] as const;
/** One person means single dishes; every other count is a dala size. */
export const SINGLE_PERSON = 1;
export const PERSON_COUNTS = [SINGLE_PERSON, 2, 3, 4, 6, 8, 10] as const;
/** grid: three across; compact: four smaller cards across; list: one wide row per dish. */
export const VIEWS = ['grid', 'compact', 'list'] as const;

/** The API refuses later pages; a hand-edited URL beyond it starts again at page 1. */
const MAX_PAGE = 10_000;

export type PageSize = (typeof PAGE_SIZES)[number];
export type Sort = (typeof SORTS)[number];
export type View = (typeof VIEWS)[number];

export interface ShopFilters {
  page: number;
  pageSize: PageSize;
  sort: Sort;
  view: View;
  inStock: boolean;
  hot: boolean;
  persons: number | null;
  /** Whole taka. */
  priceMin: number | null;
  priceMax: number | null;
  q: string;
}

export const DEFAULT_FILTERS: ShopFilters = {
  page: 1,
  pageSize: 12,
  sort: 'default',
  view: 'grid',
  inStock: false,
  hot: false,
  persons: null,
  priceMin: null,
  priceMax: null,
  q: '',
};

type RawParams = URLSearchParams | Record<string, string | string[] | undefined>;

function read(params: RawParams, key: string): string | undefined {
  if (params instanceof URLSearchParams) return params.get(key) ?? undefined;
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

function oneOf<T extends string | number>(
  options: readonly T[],
  value: T | undefined,
  fallback: T,
) {
  return value !== undefined && options.includes(value) ? value : fallback;
}

function wholeNumber(value: string | undefined): number | null {
  if (value === undefined || !/^\d{1,7}$/.test(value)) return null;
  return Number(value);
}

export function parseFilters(params: RawParams): ShopFilters {
  const page = wholeNumber(read(params, 'page'));
  const pageSize = wholeNumber(read(params, 'size')) ?? undefined;
  const persons = wholeNumber(read(params, 'persons')) ?? undefined;
  return {
    page: page !== null && page >= 1 && page <= MAX_PAGE ? page : 1,
    pageSize: oneOf<number>(PAGE_SIZES, pageSize, DEFAULT_FILTERS.pageSize) as PageSize,
    sort: oneOf<string>(SORTS, read(params, 'sort'), 'default') as Sort,
    view: oneOf<string>(VIEWS, read(params, 'view'), 'grid') as View,
    inStock: read(params, 'stock') === '1',
    hot: read(params, 'hot') === '1',
    persons:
      persons !== undefined && (PERSON_COUNTS as readonly number[]).includes(persons)
        ? persons
        : null,
    priceMin: wholeNumber(read(params, 'min')),
    priceMax: wholeNumber(read(params, 'max')),
    q: (read(params, 'q') ?? '').trim().slice(0, 100),
  };
}

/** Only values that differ from the defaults, in a fixed order, so equal filters give equal URLs. */
export function serializeFilters(filters: ShopFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.persons !== null) params.set('persons', String(filters.persons));
  if (filters.inStock) params.set('stock', '1');
  if (filters.hot) params.set('hot', '1');
  if (filters.priceMin !== null) params.set('min', String(filters.priceMin));
  if (filters.priceMax !== null) params.set('max', String(filters.priceMax));
  if (filters.sort !== DEFAULT_FILTERS.sort) params.set('sort', filters.sort);
  if (filters.pageSize !== DEFAULT_FILTERS.pageSize) params.set('size', String(filters.pageSize));
  if (filters.view !== DEFAULT_FILTERS.view) params.set('view', filters.view);
  if (filters.page !== 1) params.set('page', String(filters.page));
  return params;
}

/** A change to anything but the page or the layout starts again from page 1. */
export function withChange(filters: ShopFilters, change: Partial<ShopFilters>): ShopFilters {
  const keepsPage = Object.keys(change).every((key) => key === 'page' || key === 'view');
  return { ...filters, ...change, page: keepsPage ? (change.page ?? filters.page) : 1 };
}

export function hrefWith(pathname: string, filters: ShopFilters): string {
  const query = serializeFilters(filters).toString();
  return query ? `${pathname}?${query}` : pathname;
}

/** Dalas start at two persons, so one person asks the API for single dishes instead of a dala size. */
function personsQuery(persons: number | null) {
  if (persons === null) return {};
  return persons === SINGLE_PERSON ? { kind: 'ITEM' as const } : { persons };
}

/** The query GET /products takes for these filters. */
export function toProductQuery(filters: ShopFilters) {
  return {
    page: filters.page,
    pageSize: filters.pageSize,
    sort: filters.sort,
    ...(filters.q ? { q: filters.q } : {}),
    ...personsQuery(filters.persons),
    ...(filters.inStock ? { inStock: 'true' as const } : {}),
    ...(filters.hot ? { isHot: 'true' as const } : {}),
    ...(filters.priceMin !== null ? { priceMin: String(filters.priceMin) } : {}),
    ...(filters.priceMax !== null ? { priceMax: String(filters.priceMax) } : {}),
  };
}
