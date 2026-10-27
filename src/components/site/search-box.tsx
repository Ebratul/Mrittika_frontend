'use client';

import { MagnifyingGlassIcon } from '@phosphor-icons/react/ssr';
import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { type KeyboardEvent, useEffect, useId, useState } from 'react';

import { useRouter } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { browserApi } from '@/lib/api/browser';
import { unwrap } from '@/lib/api/errors';
import { cn } from '@/lib/cn';
import { Routes } from '@/lib/routes';

const MIN_QUERY_LENGTH = 2;
const DEBOUNCE_MS = 250;
const SUGGESTIONS = 9;

function useDebounced(value: string): string {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounced(value);
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [value]);
  return debounced;
}

/**
 * A combobox (WAI-ARIA 1.2 pattern): suggestions come from GET /products?q=, arrow keys move through them and
 * Enter opens one. Submitting without a suggestion searches the shop.
 */
export function SearchBox({ className }: { className?: string }) {
  const t = useTranslations('header');
  const locale = useLocale() as Locale;
  const router = useRouter();
  const id = useId();
  const listId = `${id}-list`;
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const term = useDebounced(query.trim());

  const suggestions = useQuery({
    queryKey: ['product-suggestions', locale, term],
    enabled: term.length >= MIN_QUERY_LENGTH,
    staleTime: 60_000,
    queryFn: async ({ signal }) =>
      unwrap(
        await browserApi.GET('/api/v1/products', {
          params: { query: { q: term, locale, pageSize: SUGGESTIONS } },
          signal,
        }),
      ).data,
  });
  const items = term.length >= MIN_QUERY_LENGTH ? (suggestions.data ?? []) : [];
  // A failed request shows nothing rather than claiming that nothing matched.
  const expanded = open && term.length >= MIN_QUERY_LENGTH && suggestions.isSuccess;

  function choose(slug: string) {
    setOpen(false);
    router.push(Routes.product(slug));
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      setOpen(false);
      setActive(-1);
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    if (items.length === 0) return;
    setOpen(true);
    const step = event.key === 'ArrowDown' ? 1 : -1;
    setActive((current) => (current + step + items.length) % items.length);
  }

  const activeItem = expanded ? items[active] : undefined;

  return (
    <form
      role="search"
      className={cn('relative', className)}
      onSubmit={(event) => {
        event.preventDefault();
        if (activeItem) {
          choose(activeItem.slug);
          return;
        }
        if (query.trim()) router.push(`${Routes.shop}?q=${encodeURIComponent(query.trim())}`);
      }}
    >
      <label htmlFor={id} className="sr-only">
        {t('searchLabel')}
      </label>
      <MagnifyingGlassIcon
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-primary"
      />
      <input
        id={id}
        type="search"
        role="combobox"
        autoComplete="off"
        enterKeyHint="search"
        aria-expanded={expanded}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={activeItem ? `${listId}-${activeItem.slug}` : undefined}
        placeholder={t('searchPlaceholder')}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onFocus={() => {
          setOpen(true);
        }}
        onBlur={() => {
          setOpen(false);
        }}
        onKeyDown={onKeyDown}
        className="min-h-11 w-full rounded-md border border-line-strong bg-surface pr-3 pl-11 text-base text-ink transition-shadow duration-200 ease-calm placeholder:text-ink-muted focus-visible:border-primary focus-visible:shadow-[0_0_0_4px_var(--color-clay-100)]"
      />
      <ul
        id={listId}
        role="listbox"
        aria-label={t('searchLabel')}
        hidden={!expanded}
        className="absolute inset-x-0 top-full z-40 mt-1 max-h-80 overflow-y-auto rounded-sm border border-line bg-surface py-1 shadow-overlay"
      >
        {items.length === 0 ? (
          <li
            role="option"
            aria-selected={false}
            aria-disabled
            className="px-3 py-2.5 text-sm text-ink-muted"
          >
            {t('searchEmpty')}
          </li>
        ) : (
          items.map((item, index) => (
            <li
              key={item.slug}
              id={`${listId}-${item.slug}`}
              role="option"
              aria-selected={index === active}
              // mousedown, not click: it fires before the input's blur closes the list.
              onMouseDown={(event) => {
                event.preventDefault();
                choose(item.slug);
              }}
              className={cn(
                'flex min-h-11 cursor-pointer items-center justify-between gap-3 px-3 py-2 text-base',
                index === active ? 'bg-tint text-primary' : 'hover:bg-tint',
              )}
            >
              <span>{item.name}</span>
              <span className="text-sm text-ink-muted">{item.category.name}</span>
            </li>
          ))
        )}
      </ul>
    </form>
  );
}
