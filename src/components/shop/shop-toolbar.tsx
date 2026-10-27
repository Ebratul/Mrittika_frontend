'use client';

import { CaretDownIcon, GridNineIcon, RowsIcon, SquaresFourIcon } from '@phosphor-icons/react/ssr';
import { useFormatter, useTranslations } from 'next-intl';
import { Fragment, useId } from 'react';

import { cn } from '@/lib/cn';
import { PAGE_SIZES, type Sort, SORTS, type View } from '@/lib/shop-filters';

import { useShopNav } from './shop-nav';

// Ordered as the layouts get denser: one dish per row, three across, four across.
const VIEW_ICONS = [
  ['list', RowsIcon],
  ['grid', SquaresFourIcon],
  ['compact', GridNineIcon],
] as const satisfies readonly (readonly [View, unknown])[];

/** Sort, page size and layout: how the results are shown, not which ones. */
export function ShopToolbar({ total }: { total: number }) {
  const t = useTranslations('shop');
  const format = useFormatter();
  const sortId = useId();
  const { filters, change } = useShopNav();
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-md border border-line bg-surface px-4 py-3 shadow-[0_4px_14px_-12px_rgb(46_33_26/0.3)]">
      <p className="mr-auto text-sm font-medium text-ink-muted" aria-live="polite">
        {t('results', { count: total })}
      </p>

      <div
        role="group"
        aria-label={t('pageSize')}
        className="flex items-center gap-1 text-sm text-ink-muted"
      >
        <span aria-hidden className="mr-1 font-semibold text-ink">
          {t('show')}:
        </span>
        {PAGE_SIZES.map((size, index) => {
          const on = filters.pageSize === size;
          return (
            <Fragment key={size}>
              {index > 0 ? (
                <span aria-hidden className="text-line-strong">
                  /
                </span>
              ) : null}
              <button
                type="button"
                aria-pressed={on}
                onClick={() => {
                  change({ pageSize: size });
                }}
                className={cn(
                  'inline-flex min-h-11 min-w-8 items-center justify-center rounded-sm px-1 tabular transition-colors duration-200 ease-calm',
                  on ? 'font-bold text-ink' : 'hover:text-primary',
                )}
              >
                {format.number(size)}
              </button>
            </Fragment>
          );
        })}
      </div>

      <div role="group" aria-label={t('view')} className="flex items-center gap-0.5">
        {VIEW_ICONS.map(([view, Icon]) => {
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
                'inline-flex size-11 items-center justify-center rounded-sm transition-colors duration-200 ease-calm',
                on ? 'bg-tint text-primary' : 'text-ink-muted hover:bg-tint hover:text-ink',
              )}
            >
              <Icon aria-hidden weight={on ? 'fill' : 'regular'} className="size-6" />
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor={sortId} className="text-sm font-semibold text-ink">
          {t('sort')}
        </label>
        <div className="relative">
          <select
            id={sortId}
            value={filters.sort}
            onChange={(event) => {
              change({ sort: event.target.value as Sort });
            }}
            className="min-h-11 min-w-48 appearance-none rounded-md border border-line-strong bg-surface py-2 pr-10 pl-3 text-sm font-medium text-ink transition-colors duration-200 ease-calm hover:border-primary focus-visible:border-primary"
          >
            {SORTS.map((sort) => (
              <option key={sort} value={sort}>
                {t(`sortOptions.${sort}`)}
              </option>
            ))}
          </select>
          <CaretDownIcon
            aria-hidden
            className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-muted"
          />
        </div>
      </div>
    </div>
  );
}
