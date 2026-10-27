'use client';

import { XIcon } from '@phosphor-icons/react/ssr';
import { useFormatter, useTranslations } from 'next-intl';
import { useId } from 'react';

import { SegmentedControl } from '@/components/ui/segmented-control';
import type { ProductSummary } from '@/lib/api/catalog';

/**
 * The dala sizes as a row of person counts, small enough for a listing card. Tapping the chosen size again, or
 * "বাদ দিন", clears it; the card then waits for a size before anything goes into the cart.
 */
export function CardSizePicker({
  variants,
  value,
  onChange,
}: {
  variants: ProductSummary['variants'];
  value: string;
  /** Called with an empty string when the size is cleared. */
  onChange: (id: string) => void;
}) {
  const p = useTranslations('product');
  const t = useTranslations('shop');
  const format = useFormatter();
  const name = useId();
  const clear = () => {
    onChange('');
  };
  return (
    <div className="relative">
      {value ? (
        <button
          type="button"
          onClick={clear}
          // The hit area grows upward into the legend row to 44px, never down over the size chips.
          className="absolute -top-1 right-0 inline-flex min-h-7 items-center gap-1 rounded-sm px-1.5 text-xs font-semibold text-ink-muted after:absolute after:-inset-x-2 after:-top-4 after:bottom-0 after:content-[''] hover:bg-tint hover:text-primary"
        >
          <XIcon aria-hidden weight="bold" className="size-3" />
          {t('card.clearSize')}
        </button>
      ) : null}
      <SegmentedControl
        legend={p('personsLabel')}
        name={name}
        options={variants.map((option) => ({
          value: option.id,
          label: format.number(option.persons),
        }))}
        value={value}
        onChange={onChange}
        onClear={clear}
        className="[&_legend]:mb-1.5 [&_legend]:text-xs [&_legend]:text-ink-muted [&>div]:rounded-md [&>div]:bg-rice-50 [&_label]:min-h-10 [&_label]:min-w-9 [&_label]:px-1.5 [&_label]:text-sm"
      />
    </div>
  );
}
