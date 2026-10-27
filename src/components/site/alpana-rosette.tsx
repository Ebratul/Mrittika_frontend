import { cn } from '@/lib/cn';

const INNER_PETALS = Array.from({ length: 8 }, (_, i) => i * 45);
const OUTER_PETALS = Array.from({ length: 16 }, (_, i) => i * 22.5);

/** The round alpana drawn on courtyard floors for festivals: rings of petals around a centre dot. */
export function AlpanaRosette({ className }: { className?: string }) {
  return (
    <svg
      viewBox="-100 -100 200 200"
      aria-hidden
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      className={cn('block', className)}
    >
      <circle r="5" fill="currentColor" stroke="none" />
      <circle r="13" />
      {INNER_PETALS.map((angle) => (
        <path
          key={angle}
          d="M0-16C6-24 6-36 0-44C-6-36-6-24 0-16Z"
          transform={`rotate(${String(angle)})`}
        />
      ))}
      <circle r="50" strokeWidth="2.4" strokeDasharray="0.1 6" strokeLinecap="round" />
      {OUTER_PETALS.map((angle) => (
        <path
          key={angle}
          d="M0-56C7-64 7-78 0-86C-7-78-7-64 0-56Z"
          transform={`rotate(${String(angle)})`}
        />
      ))}
      {OUTER_PETALS.map((angle) => (
        <circle
          key={angle}
          cy="-92"
          r="1.8"
          fill="currentColor"
          stroke="none"
          transform={`rotate(${String(angle + 11.25)})`}
        />
      ))}
      <circle r="98" />
    </svg>
  );
}
