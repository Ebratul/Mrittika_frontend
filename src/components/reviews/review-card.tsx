import { QuotesIcon } from '@phosphor-icons/react/ssr';

import type { Locale } from '@/i18n/routing';
import type { Review } from '@/lib/api/content';
import { formatDate } from '@/lib/format';

import { Stars } from './stars';

export function ReviewCard({ review, locale }: { review: Review; locale: Locale }) {
  return (
    <figure className="flex flex-col gap-3 rounded-md border border-line bg-surface p-5">
      <div className="flex items-center justify-between gap-3">
        <Stars rating={review.rating} />
        <QuotesIcon aria-hidden weight="duotone" className="size-7 text-clay-300" />
      </div>
      <blockquote className="text-ink">{review.text}</blockquote>
      <figcaption className="mt-auto flex flex-wrap items-baseline justify-between gap-2 text-sm">
        <span className="font-semibold text-ink">{review.name}</span>
        <time dateTime={review.createdAt} className="text-ink-muted">
          {formatDate(review.createdAt, locale)}
        </time>
      </figcaption>
    </figure>
  );
}
