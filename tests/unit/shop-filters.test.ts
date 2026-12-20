import { describe, expect, it } from 'vitest';

import {
  DEFAULT_FILTERS,
  hrefWith,
  parseFilters,
  serializeFilters,
  toProductQuery,
  withChange,
} from '@/lib/shop-filters';

describe('shop filters in the URL', () => {
  it('leaves a clean URL for the defaults', () => {
    expect(serializeFilters(DEFAULT_FILTERS).toString()).toBe('');
    expect(hrefWith('/shop', DEFAULT_FILTERS)).toBe('/shop');
  });

  it('round-trips every filter', () => {
    const filters = {
      ...DEFAULT_FILTERS,
      q: 'কাচ্চি',
      persons: 6,
      inStock: true,
      hot: true,
      priceMin: 500,
      priceMax: 3000,
      sort: 'price_asc' as const,
      pageSize: 24 as const,
      view: 'list' as const,
      page: 3,
    };
    expect(parseFilters(serializeFilters(filters))).toEqual(filters);
  });

  it('writes parameters in a fixed order, so equal filters give equal URLs', () => {
    const a = parseFilters(new URLSearchParams('sort=newest&persons=4&stock=1'));
    const b = parseFilters(new URLSearchParams('stock=1&sort=newest&persons=4'));
    expect(hrefWith('/category/dala', a)).toBe(hrefWith('/category/dala', b));
    expect(hrefWith('/category/dala', a)).toBe('/category/dala?persons=4&stock=1&sort=newest');
  });

  it('falls back to defaults for unknown or malformed values', () => {
    expect(
      parseFilters({
        page: '-2',
        size: '50',
        sort: 'cheapest',
        persons: '5',
        view: 'table',
        min: '1e3',
      }),
    ).toEqual(DEFAULT_FILTERS);
  });

  it('keeps the compact layout in the URL', () => {
    const compact = { ...DEFAULT_FILTERS, view: 'compact' as const };
    expect(hrefWith('/shop', compact)).toBe('/shop?view=compact');
    expect(parseFilters(new URLSearchParams('view=compact')).view).toBe('compact');
  });

  it('reads the first of repeated parameters from Next searchParams', () => {
    expect(parseFilters({ persons: ['8', '2'] }).persons).toBe(8);
  });

  it('goes back to page 1 when the results change, but not when only the layout does', () => {
    const onPage3 = { ...DEFAULT_FILTERS, page: 3 };
    expect(withChange(onPage3, { persons: 6 }).page).toBe(1);
    expect(withChange(onPage3, { view: 'list' }).page).toBe(3);
    expect(withChange(onPage3, { view: 'compact' }).page).toBe(3);
    expect(withChange(onPage3, { page: 4 }).page).toBe(4);
  });

  it('asks for single dishes when the count is one person', () => {
    const single = parseFilters(new URLSearchParams('persons=1'));
    expect(single.persons).toBe(1);
    expect(hrefWith('/shop', single)).toBe('/shop?persons=1');
    expect(toProductQuery(single)).toEqual({
      page: 1,
      pageSize: 12,
      sort: 'default',
      kind: 'ITEM',
    });
  });

  it('turns filters into the API query, omitting the ones that are off', () => {
    expect(toProductQuery(DEFAULT_FILTERS)).toEqual({ page: 1, pageSize: 12, sort: 'default' });
    expect(
      toProductQuery({ ...DEFAULT_FILTERS, persons: 6, hot: true, inStock: true, priceMax: 2000 }),
    ).toEqual({
      page: 1,
      pageSize: 12,
      sort: 'default',
      persons: 6,
      inStock: 'true',
      isHot: 'true',
      priceMax: '2000',
    });
  });
});
