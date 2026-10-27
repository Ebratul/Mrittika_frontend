'use client';

import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { type ReactNode, useEffect, useRef, useState } from 'react';

import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/cn';

export interface CarouselItem {
  key: string;
  href: string;
  label: string;
  active: boolean;
  visual: ReactNode;
  /** Tint of the round badge when the item is not the current one. */
  tint: string;
}

// Pixels per second; slow enough to read a label as it passes.
const SPEED = 28;
// After a swipe, wheel or arrow the strip waits this long before it starts moving again.
const RESUME_AFTER = 2500;

/**
 * The categories glide by on their own and loop without an end; any hover, focus, touch or wheel stops them so a
 * tap never lands on a moving target. With reduced motion, or when everything fits, the strip simply stands still.
 */
export function CategoryCarousel({ label, items }: { label: string; items: CarouselItem[] }) {
  const t = useTranslations('common');
  const viewport = useRef<HTMLDivElement>(null);
  const firstSet = useRef<HTMLUListElement>(null);
  const [looping, setLooping] = useState(false);

  useEffect(() => {
    const view = viewport.current;
    const set = firstSet.current;
    if (!view || !set) return;
    const measure = () => {
      setLooping(set.scrollWidth > view.clientWidth + 8);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(view);
    observer.observe(set);
    return () => {
      observer.disconnect();
    };
  }, []);

  // Start with the current category in view.
  useEffect(() => {
    const view = viewport.current;
    const active = view?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!view || !active) return;
    view.scrollLeft = Math.max(
      0,
      active.offsetLeft - view.clientWidth / 2 + active.offsetWidth / 2,
    );
  }, []);

  const hovering = useRef(false);
  const pausedUntil = useRef(0);
  const pauseFor = (ms: number) => {
    pausedUntil.current = Math.max(pausedUntil.current, performance.now() + ms);
  };

  useEffect(() => {
    const view = viewport.current;
    const set = firstSet.current;
    if (!view || !set || !looping) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;
    let last = performance.now();
    // Kept as a float: browsers round scrollLeft, which would stall a slow glide.
    let position = view.scrollLeft;
    const tick = (now: number) => {
      const elapsed = Math.min(now - last, 64);
      last = now;
      const loop = set.offsetWidth;
      // Someone scrolled by hand since the last frame: carry on from where they left it.
      if (Math.abs(view.scrollLeft - position) > 2) position = view.scrollLeft;
      if (!hovering.current && now > pausedUntil.current) {
        position += (SPEED * elapsed) / 1000;
        if (position >= loop) position -= loop;
        view.scrollLeft = position;
      } else if (view.scrollLeft >= loop) {
        position = view.scrollLeft - loop;
        view.scrollLeft = position;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [looping]);

  const step = (direction: 1 | -1) => {
    const view = viewport.current;
    if (!view) return;
    pauseFor(RESUME_AFTER);
    const set = firstSet.current;
    // Going back from the very start jumps one loop ahead first, so the strip has no left edge either.
    if (direction < 0 && looping && set && view.scrollLeft < view.clientWidth)
      view.scrollLeft += set.offsetWidth;
    view.scrollBy({ left: direction * view.clientWidth * 0.7, behavior: 'smooth' });
  };

  const renderSet = (copy: boolean) => (
    <ul
      ref={copy ? undefined : firstSet}
      aria-hidden={copy || undefined}
      className="flex shrink-0 gap-3 pr-3 sm:gap-5 sm:pr-5"
    >
      {items.map((item) => (
        <li key={item.key} className="shrink-0">
          <Link
            href={item.href}
            tabIndex={copy ? -1 : undefined}
            aria-current={!copy && item.active ? 'page' : undefined}
            className="group/cat flex w-24 flex-col items-center gap-2.5 rounded-md px-1 py-2 text-center sm:w-28"
          >
            <span
              className={cn(
                'relative flex size-20 items-center justify-center overflow-hidden rounded-full transition-all duration-300 ease-calm sm:size-24',
                'shadow-[0_6px_18px_-10px_rgb(90_44_27/0.45)] group-hover/cat:-translate-y-1 group-hover/cat:shadow-[0_14px_28px_-12px_rgb(90_44_27/0.55)]',
                item.active
                  ? 'bg-primary text-on-primary ring-2 ring-primary ring-offset-3 ring-offset-page'
                  : cn(item.tint, 'ring-1 ring-line group-hover/cat:ring-clay-300'),
              )}
            >
              <span className="flex size-full items-center justify-center transition-transform duration-300 ease-calm group-hover/cat:scale-110">
                {item.visual}
              </span>
            </span>
            <span
              className={cn(
                'text-sm leading-snug font-semibold transition-colors',
                item.active ? 'text-primary' : 'text-ink group-hover/cat:text-primary',
              )}
            >
              {item.label}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );

  const arrow =
    'absolute top-14 z-10 hidden size-10 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-surface text-ink shadow-overlay transition-colors hover:border-primary hover:text-primary sm:flex';

  return (
    <nav
      aria-label={label}
      className="relative -mx-4 sm:-mx-6"
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') hovering.current = true;
      }}
      onPointerLeave={() => {
        hovering.current = false;
      }}
      onFocus={() => {
        hovering.current = true;
      }}
      onBlur={() => {
        hovering.current = false;
      }}
      onTouchStart={() => {
        pauseFor(RESUME_AFTER * 2);
      }}
      onWheel={() => {
        pauseFor(RESUME_AFTER);
      }}
    >
      <div
        ref={viewport}
        className={cn(
          'flex overflow-x-auto px-4 [scrollbar-width:none] sm:px-6 [&::-webkit-scrollbar]:hidden',
          looping &&
            '[mask-image:linear-gradient(to_right,transparent,black_4rem,black_calc(100%-4rem),transparent)]',
        )}
      >
        {renderSet(false)}
        {looping ? renderSet(true) : null}
      </div>
      {looping ? (
        <>
          <button
            type="button"
            aria-label={t('previous')}
            onClick={() => {
              step(-1);
            }}
            className={cn(arrow, 'left-2 sm:left-3')}
          >
            <CaretLeftIcon aria-hidden weight="bold" className="size-4" />
          </button>
          <button
            type="button"
            aria-label={t('next')}
            onClick={() => {
              step(1);
            }}
            className={cn(arrow, 'right-2 sm:right-3')}
          >
            <CaretRightIcon aria-hidden weight="bold" className="size-4" />
          </button>
        </>
      ) : null}
    </nav>
  );
}
