import { useId } from 'react';

import { cn } from '@/lib/cn';

/**
 * A hand-drawn alpana border (DESIGN_SYSTEM.md, rule 3): lotus petals strung between dots, tiled to any width.
 * The tile starts at the centre, so both ends of the band are cut the same way.
 */
export function AlpanaDivider({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg aria-hidden className={cn('block h-4 w-full', className)}>
      <defs>
        <pattern id={id} x="50%" width="40" height="16" patternUnits="userSpaceOnUse">
          <path
            d="M10 8c3.2-4.3 6.5-6.2 10-6.2S26.8 3.7 30 8c-3.2 4.3-6.5 6.2-10 6.2S13.2 12.3 10 8Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
            className="text-turmeric-500"
          />
          <path d="M20 5.2 22.8 8 20 10.8 17.2 8Z" fill="currentColor" className="text-clay-400" />
          <circle cx="3" cy="8" r="1.3" fill="currentColor" className="text-turmeric-500" />
          <circle cx="37" cy="8" r="1.3" fill="currentColor" className="text-turmeric-500" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
