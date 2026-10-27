import { CaretRightIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';

interface Crumb {
  label: string;
  href?: string;
}

/** The last crumb is the current page and is never a link. */
export function Breadcrumb({ items }: { items: readonly Crumb[] }) {
  const t = useTranslations('common');
  return (
    <nav aria-label={t('breadcrumb')}>
      <ol className="flex flex-wrap items-center gap-1 text-sm text-ink-muted">
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${item.label}-${String(index)}`} className="flex items-center gap-1">
              {item.href && !last ? (
                <Link
                  href={item.href}
                  className="underline-offset-4 hover:text-primary hover:underline"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={last ? 'page' : undefined}
                  className={last ? 'font-semibold text-ink' : undefined}
                >
                  {item.label}
                </span>
              )}
              {last ? null : <CaretRightIcon aria-hidden className="size-3.5" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
