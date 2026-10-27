'use client';

import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { useLocale } from 'next-intl';

import type { Locale } from '@/i18n/routing';
import { cn } from '@/lib/cn';
import { formatTaka } from '@/lib/format';

/** The price slides when the size changes, so the eye catches that it changed (DESIGN_SYSTEM.md, Motion). */
export function AnimatedPrice({ paisa, className }: { paisa: number; className?: string }) {
  const locale = useLocale() as Locale;
  return (
    <MotionConfig reducedMotion="user">
      <span className={cn('relative inline-flex overflow-hidden tabular', className)}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={paisa}
            initial={{ y: '60%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '-60%', opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 0.61, 0.36, 1] }}
          >
            {formatTaka(paisa, locale)}
          </motion.span>
        </AnimatePresence>
      </span>
    </MotionConfig>
  );
}
