import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type StatusTone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

const TONE: Record<StatusTone, string> = {
  neutral: 'bg-stone-100 text-stone-800 ring-stone-300',
  success: 'bg-leaf-50 text-leaf-800 ring-leaf-200',
  warning: 'bg-turmeric-50 text-turmeric-900 ring-turmeric-200',
  danger: 'bg-red-50 text-red-700 ring-red-600/30',
  info: 'bg-earth-50 text-earth-800 ring-earth-200',
};

const DOT: Record<StatusTone, string> = {
  neutral: 'bg-stone-500',
  success: 'bg-leaf-600',
  warning: 'bg-turmeric-600',
  danger: 'bg-red-600',
  info: 'bg-earth-500',
};

/** A state label. The dot repeats the colour, the text carries the meaning, so colour is never the only cue. */
export function StatusPill({ tone, children }: { tone: StatusTone; children: ReactNode }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-sm px-2 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset',
        TONE[tone],
      )}
    >
      <span aria-hidden className={cn('size-1.5 rounded-full', DOT[tone])} />
      {children}
    </span>
  );
}
