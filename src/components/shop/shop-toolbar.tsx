'use client';

import { RowsIcon, SquaresFourIcon } from '@phosphor-icons/react/ssr';
import { useFormatter, useTranslations } from 'next-intl';

import { cn } from '@/lib/cn';
import { PAGE_SIZES, type PageSize, type Sort, SORTS, type View } from '@/lib/shop-filters';

import { useShopNav } from './shop-nav';

const selectClass =
  'min-h-11 rounded-md border border-line-strong bg-surface px-3 text-sm font-medium text-ink focus-visible:border-primary';

/** Sort, page size and layout: how the results are shown, not which ones. */
export function ShopToolbar({ total }: { total: number }) {
  const t = useTranslations('shop');
  const format = useFormatter();
  const { filters, change } = useShopNav();
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <p className="mr-auto text-sm text-ink-muted" aria-live="polite">
        {t('results', { count: total })}
      </p>
      <label className="flex items-center gap-2 text-sm text-ink-muted">
        {t('sort')}
        <select
          value={filters.sort}
          onChange={(event) => {
            change({ sort: event.target.value as Sort });
          }}
          className={selectClass}
        >
          {SORTS.map((sort) => (
            <option key={sort} value={sort}>
              {t(`sortOptions.${sort}`)}
            </option>
          ))}
        </select>
      </label>
      <label className="flex items-center gap-2 text-sm text-ink-muted">
        {t('pageSize')}
        <select
          value={filters.pageSize}
          onChange={(event) => {
            change({ pageSize: Number(event.target.value) as PageSize });
          }}
          className={selectClass}
        >
          {PAGE_SIZES.map((size) => (
            <option key={size} value={size}>
              {format.number(size)}
            </option>
          ))}
        </select>
      </label>
      <div
        role="group"
        aria-label={t('view')}
        className="flex rounded-md border border-line-strong bg-surface p-0.5"
      >
        {(['grid', 'list'] as const satisfies readonly View[]).map((view) => {
          const Icon = view === 'grid' ? SquaresFourIcon : RowsIcon;
          const on = filters.view === view;
          return (
            <button
              key={view}
              type="button"
              aria-pressed={on}
              aria-label={t(view)}
              title={t(view)}
              onClick={() => {
                change({ view });
              }}
              className={cn(
                'inline-flex size-10 items-center justify-center rounded-sm transition-colors duration-200 ease-calm',
                on ? 'bg-primary text-on-primary' : 'text-ink hover:bg-tint',
              )}
            >
              <Icon aria-hidden weight="duotone" className="size-5" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
