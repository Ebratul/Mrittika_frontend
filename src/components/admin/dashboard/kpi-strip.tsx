import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

export interface Kpi {
  id: string;
  label: string;
  value: string;
  /** A second line: the period, or what to do about it. */
  note?: string;
  tone?: 'neutral' | 'attention';
  icon: ReactNode;
}

/** The day's figures as one ledger row, not a grid of cards: read left to right like the cash book header. */
export function KpiStrip({ items, label }: { items: readonly Kpi[]; label: string }) {
  return (
    <section aria-label={label} className="rounded-md border border-line bg-surface">
      <dl className="grid grid-cols-2 divide-line sm:grid-cols-3 xl:grid-cols-6 [&>div]:border-line [&>div]:border-b sm:[&>div]:border-r">
        {items.map((item) => (
          <div key={item.id} className="flex flex-col gap-1 px-4 py-4">
            <dt className="flex items-center gap-2 text-sm text-ink-muted">
              <span
                className={cn(item.tone === 'attention' ? 'text-turmeric-700' : 'text-earth-600')}
              >
                {item.icon}
              </span>
              {item.label}
            </dt>
            <dd className="text-2xl font-semibold tabular">{item.value}</dd>
            {item.note ? (
              <dd
                className={cn(
                  'text-xs',
                  item.tone === 'attention' ? 'font-semibold text-turmeric-800' : 'text-ink-muted',
                )}
              >
                {item.note}
              </dd>
            ) : null}
          </div>
        ))}
      </dl>
    </section>
  );
}
