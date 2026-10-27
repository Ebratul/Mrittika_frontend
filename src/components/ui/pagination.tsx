import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react/ssr';
import { useFormatter, useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';

/** Pages to show: the ends, the current page and its neighbours; gaps become an ellipsis. */
export function pageWindow(page: number, totalPages: number): (number | 'gap')[] {
  const wanted = new Set([1, totalPages, page - 1, page, page + 1]);
  const pages = [...wanted].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);
  return pages.flatMap((p, index) => {
    const previous = pages[index - 1];
    return previous !== undefined && p - previous > 1 ? (['gap', p] as const) : [p];
  });
}

const item =
  'inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm px-2 text-sm font-semibold tabular';

interface PaginationProps {
  page: number;
  totalPages: number;
  /** Links rather than buttons, so every page has its own URL and works without JavaScript. */
  hrefFor: (page: number) => string;
}

export function Pagination({ page, totalPages, hrefFor }: PaginationProps) {
  const t = useTranslations('common');
  const format = useFormatter();
  if (totalPages <= 1) return null;
  return (
    <nav aria-label={t('pagination')}>
      <ul className="flex flex-wrap items-center gap-1">
        <li>
          {page > 1 ? (
            <Link
              href={hrefFor(page - 1)}
              className={cn(item, 'hover:bg-tint')}
              aria-label={t('previous')}
            >
              <CaretLeftIcon aria-hidden className="size-4" />
            </Link>
          ) : null}
        </li>
        {pageWindow(page, totalPages).map((entry, index) =>
          entry === 'gap' ? (
            <li key={`gap-${String(index)}`} aria-hidden className={cn(item, 'text-ink-muted')}>
              …
            </li>
          ) : (
            <li key={entry}>
              <Link
                href={hrefFor(entry)}
                aria-current={entry === page ? 'page' : undefined}
                aria-label={
                  entry === page ? t('currentPage', { page: entry }) : t('page', { page: entry })
                }
                className={cn(
                  item,
                  entry === page ? 'bg-primary text-on-primary' : 'text-ink hover:bg-tint',
                )}
              >
                {format.number(entry)}
              </Link>
            </li>
          ),
        )}
        <li>
          {page < totalPages ? (
            <Link
              href={hrefFor(page + 1)}
              className={cn(item, 'hover:bg-tint')}
              aria-label={t('next')}
            >
              <CaretRightIcon aria-hidden className="size-4" />
            </Link>
          ) : null}
        </li>
      </ul>
    </nav>
  );
}
