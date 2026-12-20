'use client';

import { useFormatter } from 'next-intl';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import type { DailyAccountsDay } from '@/lib/admin/accounts/types';
import { useAmounts } from '@/lib/admin/accounts/use-money';
import { toPaisa } from '@/lib/format';

interface Point {
  day: number;
  sale: number;
  gain: number;
  loss: number;
  salePaisa: number;
  netPaisa: number;
}

interface Labels {
  saleLabel: string;
  netLabel: string;
}

function NetTooltip({
  active,
  payload,
  saleLabel,
  netLabel,
}: Labels & { active: boolean; payload: readonly { payload?: unknown }[] }) {
  const format = useFormatter();
  const { paisa } = useAmounts();
  const point = payload[0]?.payload as Point | undefined;
  if (!active || !point) return null;
  return (
    <div className="rounded-sm border border-line bg-surface px-3 py-2 text-sm shadow-overlay">
      <p className="font-semibold">{format.number(point.day)}</p>
      <p className="tabular">
        {saleLabel}: {paisa(point.salePaisa)}
      </p>
      <p className={point.netPaisa < 0 ? 'text-danger tabular' : 'tabular'}>
        {netLabel}: {paisa(point.netPaisa)}
      </p>
    </div>
  );
}

/** Sale and net per day of the month; a day that lost money shows its net bar in red. */
export function NetChart({
  days,
  label,
  saleLabel,
  netLabel,
}: Labels & { days: readonly DailyAccountsDay[]; label: string }) {
  const format = useFormatter();
  const points: Point[] = days.map((day) => {
    const salePaisa = toPaisa(day.sale);
    const netPaisa = toPaisa(day.net);
    return {
      day: Number(day.date.slice(8)),
      sale: salePaisa / 100,
      gain: netPaisa >= 0 ? netPaisa / 100 : 0,
      loss: netPaisa < 0 ? netPaisa / 100 : 0,
      salePaisa,
      netPaisa,
    };
  });
  return (
    <div role="img" aria-label={label} className="h-64 w-full text-ink-muted">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={points} margin={{ top: 8, right: 4, bottom: 0, left: 0 }} barGap={1}>
          <CartesianGrid vertical={false} stroke="currentColor" strokeOpacity={0.15} />
          <XAxis
            dataKey="day"
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
            tick={{ fill: 'currentColor', fontSize: 12 }}
            tickFormatter={(day: number) => format.number(day)}
          />
          <YAxis
            width={56}
            tickLine={false}
            axisLine={false}
            tick={{ fill: 'currentColor', fontSize: 12 }}
            tickFormatter={(taka: number) => `৳${format.number(taka, { notation: 'compact' })}`}
          />
          <Tooltip
            cursor={{ fill: 'currentColor', fillOpacity: 0.08 }}
            content={(props) => (
              <NetTooltip
                active={props.active}
                payload={props.payload}
                saleLabel={saleLabel}
                netLabel={netLabel}
              />
            )}
          />
          <Bar dataKey="sale" fill="var(--color-earth-300)" isAnimationActive={false} />
          <Bar
            dataKey="gain"
            stackId="net"
            fill="var(--color-leaf-600)"
            isAnimationActive={false}
          />
          <Bar dataKey="loss" stackId="net" fill="var(--color-red-600)" isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
