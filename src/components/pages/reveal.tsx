'use client';

import { type ReactNode, useEffect, useRef } from 'react';

import { cn } from '@/lib/cn';

/**
 * Fades a section in as it scrolls into view (250 ms). The server renders it visible, so the content is there
 * without JavaScript; only sections that start below the fold wait for the reader, and reduced motion skips it.
 * The state lives in a data attribute, so revealing never re-renders the section.
 */
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (element.getBoundingClientRect().top < window.innerHeight) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          element.dataset.reveal = 'shown';
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    element.dataset.reveal = 'waiting';
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        'data-[reveal=waiting]:translate-y-3 data-[reveal=waiting]:opacity-0',
        'data-[reveal=shown]:transition data-[reveal=shown]:duration-250 data-[reveal=shown]:ease-calm',
        className,
      )}
    >
      {children}
    </div>
  );
}
