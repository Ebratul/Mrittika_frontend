import { useLocale } from 'next-intl';

import type { Locale } from '@/i18n/routing';
import { cn } from '@/lib/cn';
import { formatTaka } from '@/lib/format';

interface PriceTextProps {
  /** Integer paisa; the server's amount, never recomputed here. */
  paisa: number;
  /** The old price, shown struck through when it is higher. */
  compareAtPaisa?: number | null;
  className?: string;
}

export function PriceText({ paisa, compareAtPaisa, className }: PriceTextProps) {
  const locale = useLocale() as Locale;
  const showCompare = compareAtPaisa != null && compareAtPaisa > paisa;
  return (
    <span className={cn('inline-flex items-baseline gap-2 tabular', className)}>
      <span className="font-semibold text-primary">{formatTaka(paisa, locale)}</span>
      {showCompare ? (
        <del className="text-sm text-ink-muted">{formatTaka(compareAtPaisa, locale)}</del>
      ) : null}
    </span>
  );
}
