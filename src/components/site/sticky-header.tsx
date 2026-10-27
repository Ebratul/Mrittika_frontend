'use client';

import { type ReactNode, useEffect, useRef, useState } from 'react';

import { cn } from '@/lib/cn';

/**
 * The header shrinks once the top of the page has scrolled away. A sentinel and an IntersectionObserver
 * avoid running code on every scroll event.
 */
export function StickyHeader({ children }: { children: ReactNode }) {
  const sentinel = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const element = sentinel.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      setCompact(entry ? !entry.isIntersecting : false);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <>
      <div ref={sentinel} aria-hidden className="h-px" />
      <header
        data-compact={compact || undefined}
        className={cn(
          'group sticky top-0 z-30 border-b bg-page transition-[padding,border-color] duration-200 ease-calm',
          compact ? 'border-line py-1' : 'border-transparent py-3',
        )}
      >
        {children}
      </header>
    </>
  );
}
