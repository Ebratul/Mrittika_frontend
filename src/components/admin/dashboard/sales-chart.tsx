'use client';

import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import type { Locale } from '@/i18n/routing';
import { formatTaka, toPaisa } from '@/lib/format';

export interface SalesPoint {
  date: string;
  orders: number;
  sales: string;
}

interface Row {
  date: string;
  taka: number;
  paisa: number;
  orders: number;
}

function SalesTooltip({
  active,
  payload,
}: {
  active: boolean;
  payload: readonly { payload?: unknown }[];
}) {
  const t = useTranslations('adminDashboard');
  const locale = useLocale() as Locale;
  const format = useFormatter();
  const row = payload[0]?.payload as Row | undefined;
  if (!active || !row) return null;
  return (
    <div className="rounded-sm border border-line bg-surface px-3 py-2 text-sm shadow-overlay">
      <p className="font-semibold">
        {format.dateTime(new Date(`${row.date}T00:00:00+06:00`), {
          dateStyle: 'medium',
          timeZone: 'Asia/Dhaka',
        })}
      </p>
      <p className="tabular">{formatTaka(row.paisa, locale)}</p>
      <p className="text-ink-muted">{t('ordersCount', { count: row.orders })}</p>
    </div>
  );
}

/** Thirty days of delivered sales, one bar a day, in one earthy hue; the title names the series. */
export function SalesChart({ series }: { series: readonly SalesPoint[] }) {
  const format = useFormatter();
  const rows: Row[] = series.map((point) => {
    const paisa = toPaisa(point.sales);
    return { date: point.date, paisa, taka: paisa / 100, orders: point.orders };
  });
  return (
    <div className="h-64 w-full text-leaf-600">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 8, right: 4, bottom: 0, left: 0 }} barCategoryGap={2}>
          <CartesianGrid vertical={false} stroke="currentColor" strokeOpacity={0.12} />
          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
            minTickGap={24}
            tick={{ fill: 'currentColor', fontSize: 12, className: 'text-ink-muted' }}
            tickFormatter={(day: string) =>
              format.dateTime(new Date(`${day}T00:00:00+06:00`), {
                day: 'numeric',
                month: 'short',
                timeZone: 'Asia/Dhaka',
              })
            }
          />
          <YAxis
            width={56}
            tickLine={false}
            axisLine={false}
            tick={{ fill: 'currentColor', fontSize: 12, className: 'text-ink-muted' }}
            tickFormatter={(taka: number) => `৳${format.number(taka, { notation: 'compact' })}`}
          />
          <Tooltip
            cursor={{ fill: 'currentColor', fillOpacity: 0.08 }}
            content={(props) => <SalesTooltip active={props.active} payload={props.payload} />}
          />
          <Bar dataKey="taka" fill="currentColor" radius={[4, 4, 0, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
