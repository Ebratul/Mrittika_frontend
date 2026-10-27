'use client';

import { useFormatter, useTranslations } from 'next-intl';

export const ORDER_STATUSES = [
  'PENDING_CONFIRMATION',
  'CONFIRMED',
  'PREPARING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
] as const;

/** Orders per status as labelled bars: the count is printed, the bar only shows proportion. */
export function StatusBars({ counts }: { counts: Readonly<Record<string, number>> }) {
  const t = useTranslations('adminCommon.orderStatus');
  const format = useFormatter();
  const max = Math.max(1, ...ORDER_STATUSES.map((status) => counts[status] ?? 0));
  return (
    <ul className="flex flex-col gap-2.5">
      {ORDER_STATUSES.map((status) => {
        const count = counts[status] ?? 0;
        return (
          <li
            key={status}
            className="grid grid-cols-[minmax(0,9rem)_1fr_auto] items-center gap-3 text-sm"
          >
            <span className="truncate">{t(status)}</span>
            <span aria-hidden className="h-3 rounded-sm bg-stone-100">
              <span
                className={`block h-full rounded-sm ${status === 'CANCELLED' ? 'bg-stone-400' : 'bg-earth-500'}`}
                style={{ width: `${String((count / max) * 100)}%` }}
              />
            </span>
            <span className="min-w-8 text-right font-semibold tabular">{format.number(count)}</span>
          </li>
        );
      })}
    </ul>
  );
}
