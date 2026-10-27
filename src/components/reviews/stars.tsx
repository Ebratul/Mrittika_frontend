import { StarIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';

import { cn } from '@/lib/cn';

export function Stars({ rating, className }: { rating: number; className?: string }) {
  const t = useTranslations('reviews');
  const rounded = Math.round(rating);
  return (
    <span
      role="img"
      aria-label={t('stars', { rating: rounded })}
      className={cn('inline-flex gap-0.5', className)}
    >
      {[1, 2, 3, 4, 5].map((step) => (
        <StarIcon
          key={step}
          aria-hidden
          weight={step <= rounded ? 'fill' : 'duotone'}
          className={cn('size-5', step <= rounded ? 'text-accent' : 'text-stone-300')}
        />
      ))}
    </span>
  );
}
