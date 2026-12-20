'use client';

import { FunnelIcon } from '@phosphor-icons/react/ssr';
import { useFormatter, useTranslations } from 'next-intl';
import { type SyntheticEvent, useOptimistic, useState, useTransition } from 'react';

import { cn } from '@/lib/cn';
import { SINGLE_PERSON } from '@/lib/shop-filters';

import { useShopNav } from './shop-nav';

const heading = 'mb-2 text-sm font-semibold text-ink';
const chip =
  'inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border px-3 text-sm font-semibold tabular transition-colors duration-200 ease-calm';

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (on: boolean) => void;
}) {
  // Ticks at once; the URL, and with it `checked`, catches up when the new results render.
  const [optimistic, setOptimistic] = useOptimistic(checked);
  const [, startTransition] = useTransition();
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium">
      <input
        type="checkbox"
        checked={optimistic}
        onChange={(event) => {
          const on = event.target.checked;
          startTransition(() => {
            setOptimistic(on);
            onChange(on);
          });
        }}
        className="size-5 accent-primary"
      />
      {label}
    </label>
  );
}

function PriceRange() {
  const t = useTranslations('shop');
  const { filters, change } = useShopNav();
  const [min, setMin] = useState(filters.priceMin === null ? '' : String(filters.priceMin));
  const [max, setMax] = useState(filters.priceMax === null ? '' : String(filters.priceMax));
  const whole = (value: string) => (/^\d{1,7}$/.test(value) ? Number(value) : null);

  function apply(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    change({ priceMin: whole(min), priceMax: whole(max) });
  }

  const input =
    'min-h-11 w-full min-w-0 rounded-md border border-line-strong bg-surface px-3 text-sm tabular focus-visible:border-primary';
  return (
    <form onSubmit={apply}>
      <fieldset>
        <legend className={heading}>{t('price')}</legend>
        <div className="flex items-center gap-2">
          <input
            inputMode="numeric"
            pattern="[0-9]*"
            aria-label={t('priceMin')}
            placeholder={t('priceMin')}
            value={min}
            onChange={(event) => {
              setMin(event.target.value);
            }}
            className={input}
          />
          <span aria-hidden className="text-ink-muted">
            –
          </span>
          <input
            inputMode="numeric"
            pattern="[0-9]*"
            aria-label={t('priceMax')}
            placeholder={t('priceMax')}
            value={max}
            onChange={(event) => {
              setMax(event.target.value);
            }}
            className={input}
          />
        </div>
        <button
          type="submit"
          className="mt-2 inline-flex min-h-11 items-center rounded-md bg-tint px-4 text-sm font-semibold text-primary transition-colors duration-200 ease-calm hover:bg-clay-100"
        >
          {t('apply')}
        </button>
      </fieldset>
    </form>
  );
}

function FilterControls({ personCounts }: { personCounts: readonly number[] }) {
  const t = useTranslations('shop');
  const format = useFormatter();
  const { filters, change, reset } = useShopNav();
  const active =
    filters.inStock ||
    filters.hot ||
    filters.persons !== null ||
    filters.priceMin !== null ||
    filters.priceMax !== null;

  return (
    <div className="flex flex-col gap-5">
      {personCounts.length > 0 ? (
        <fieldset>
          <legend className={heading}>{t('persons')}</legend>
          <div className="flex flex-wrap gap-1.5">
            {personCounts.map((count) => {
              const on = filters.persons === count;
              return (
                <button
                  key={count}
                  type="button"
                  aria-pressed={on}
                  aria-label={count === SINGLE_PERSON ? t('singleDish') : undefined}
                  title={count === SINGLE_PERSON ? t('singleDish') : undefined}
                  onClick={() => {
                    change({ persons: on ? null : count });
                  }}
                  className={cn(
                    chip,
                    on
                      ? 'border-primary bg-primary text-on-primary'
                      : 'border-line-strong text-ink hover:bg-tint',
                  )}
                >
                  {format.number(count)}
                </button>
              );
            })}
          </div>
        </fieldset>
      ) : null}
      <div>
        <Toggle
          label={t('inStock')}
          checked={filters.inStock}
          onChange={(inStock) => {
            change({ inStock });
          }}
        />
        <Toggle
          label={t('hot')}
          checked={filters.hot}
          onChange={(hot) => {
            change({ hot });
          }}
        />
      </div>
      <PriceRange key={`${String(filters.priceMin)}-${String(filters.priceMax)}`} />
      {active ? (
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-11 items-center self-start text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          {t('clear')}
        </button>
      ) : null}
    </div>
  );
}

/**
 * Which results show. On a phone the controls fold into a <details>, which works before hydration; on wide
 * screens they are a sidebar that is always open. Only one of the two is ever displayed.
 */
export function ShopFiltersPanel({ personCounts }: { personCounts: readonly number[] }) {
  const t = useTranslations('shop');
  const title = (
    <>
      <FunnelIcon aria-hidden weight="duotone" className="size-5 text-primary" />
      {t('filters')}
    </>
  );
  return (
    <>
      <details className="rounded-md border border-line bg-surface lg:hidden">
        <summary className="flex min-h-12 cursor-pointer items-center gap-2 px-4 font-semibold">
          {title}
        </summary>
        <div className="border-t border-line p-4">
          <FilterControls personCounts={personCounts} />
        </div>
      </details>
      <section
        aria-label={t('filters')}
        className="hidden rounded-md border border-line bg-surface lg:sticky lg:top-40 lg:block"
      >
        <h2 className="flex min-h-12 items-center gap-2 border-b border-line px-4 font-body text-base font-semibold">
          {title}
        </h2>
        <div className="p-4">
          <FilterControls personCounts={personCounts} />
        </div>
      </section>
    </>
  );
}
