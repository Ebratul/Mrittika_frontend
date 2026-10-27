import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

type BadgeTone = 'neutral' | 'hot' | 'success' | 'danger';

const TONE: Record<BadgeTone, string> = {
  neutral: 'bg-stone-100 text-ink',
  hot: 'bg-accent text-on-accent',
  success: 'bg-leaf-50 text-success',
  danger: 'bg-red-50 text-red-700',
};

export function Badge({ tone = 'neutral', children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-xs font-semibold',
        TONE[tone],
      )}
    >
      {children}
    </span>
  );
}
