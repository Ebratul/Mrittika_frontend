import { cn } from '@/lib/cn';

/** A clay handi with a lid: drawn for Mrittika (মৃত্তিকা, "soil"), not a stock logo. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={cn('size-10 shrink-0', className)}>
      <path
        d="M17 6.5h6a1.5 1.5 0 0 1 0 3h-6a1.5 1.5 0 0 1 0-3Z"
        fill="currentColor"
        className="text-earth-900"
      />
      <path
        d="M9 13.5c0-1.4 1.1-2.5 2.5-2.5h17c1.4 0 2.5 1.1 2.5 2.5v.5H9v-.5Z"
        fill="currentColor"
        className="text-earth-900"
      />
      <path
        d="M8 16h24c1.7 2.4 2.6 5.2 2.6 8 0 6.8-6.5 11-14.6 11S5.4 30.8 5.4 24c0-2.8.9-5.6 2.6-8Z"
        fill="currentColor"
        className="text-clay-600"
      />
      <path
        d="M8.6 22.5c3.4 1.5 7.3 2.3 11.4 2.3s8-.8 11.4-2.3"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        className="text-turmeric-500"
      />
    </svg>
  );
}
