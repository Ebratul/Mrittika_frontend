'use client';

import { useFormatter, useLocale, useTranslations } from 'next-intl';

import type { Locale } from '@/i18n/routing';
import { cn } from '@/lib/cn';
import { formatTaka, toPaisa } from '@/lib/format';

export interface DayNet {
  date: string;
  net: string;
  sale: string;
}

const POSITIVE = [
  'bg-leaf-100 text-leaf-900',
  'bg-leaf-300 text-leaf-950',
  'bg-leaf-600 text-rice-50',
];
const NEGATIVE = ['bg-red-50 text-red-700', 'bg-clay-200 text-clay-950', 'bg-red-600 text-rice-50'];

function step(value: number, max: number): number {
  if (max === 0) return 0;
  return Math.min(2, Math.floor((Math.abs(value) / max) * 3));
}

/**
 * The month as a calendar: green days earned more than they spent, red days spent more. Each cell also carries a
 * + or − sign and its amount in the label, so the colour is never the only cue.
 */
export function NetHeatmap({ month, days }: { month: string; days: readonly DayNet[] }) {
  const t = useTranslations('adminDashboard');
  const locale = useLocale() as Locale;
  const format = useFormatter();
  const first = new Date(`${month}-01T00:00:00Z`);
  const daysInMonth = new Date(
    Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0),
  ).getUTCDate();
  // Weeks start on Saturday, as in Bangladeshi calendars.
  const leading = (first.getUTCDay() + 1) % 7;
  const byDate = new Map(days.map((day) => [day.date, toPaisa(day.net)]));
  const max = Math.max(0, ...[...byDate.values()].map(Math.abs));
  const weekdays = Array.from({ length: 7 }, (_, index) =>
    format.dateTime(new Date(Date.UTC(2026, 0, 3 + index)), { weekday: 'narrow', timeZone: 'UTC' }),
  );

  return (
    <div className="flex flex-col gap-3">
      <ol className="grid grid-cols-7 gap-1 text-center text-xs" aria-label={t('heatmapLabel')}>
        {weekdays.map((name, index) => (
          <li key={`w${String(index)}`} aria-hidden className="pb-1 font-semibold text-ink-muted">
            {name}
          </li>
        ))}
        {Array.from({ length: leading }, (_, index) => (
          <li key={`b${String(index)}`} aria-hidden />
        ))}
        {Array.from({ length: daysInMonth }, (_, index) => {
          const date = `${month}-${String(index + 1).padStart(2, '0')}`;
          const net = byDate.get(date);
          const label =
            net === undefined
              ? t('heatmapNoData', { day: format.number(index + 1) })
              : t('heatmapDay', { day: format.number(index + 1), amount: formatTaka(net, locale) });
          return (
            <li
              key={date}
              title={label}
              aria-label={label}
              className={cn(
                'flex aspect-square min-h-9 flex-col items-center justify-center rounded-sm text-xs font-semibold tabular',
                net === undefined || net === 0
                  ? 'bg-stone-100 text-ink-muted'
                  : net > 0
                    ? POSITIVE[step(net, max)]
                    : NEGATIVE[step(net, max)],
              )}
            >
              <span aria-hidden>{format.number(index + 1)}</span>
              {net !== undefined && net !== 0 ? (
                <span aria-hidden>{net > 0 ? '+' : '−'}</span>
              ) : null}
            </li>
          );
        })}
      </ol>
      <p className="flex flex-wrap gap-4 text-xs text-ink-muted">
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="size-3 rounded-sm bg-leaf-300" />
          {t('heatmapProfit')}
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="size-3 rounded-sm bg-clay-200" />
          {t('heatmapLoss')}
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="size-3 rounded-sm bg-stone-100 ring-1 ring-line" />
          {t('heatmapEmpty')}
        </span>
      </p>
    </div>
  );
}
