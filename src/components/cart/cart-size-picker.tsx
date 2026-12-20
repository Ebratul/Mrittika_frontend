'use client';

import { useFormatter, useTranslations } from 'next-intl';
import { useId } from 'react';

import { SegmentedControl } from '@/components/ui/segmented-control';
import type { CartVariant } from '@/lib/cart';

/** A dala line's sizes in the cart, so the person count is chosen where the order is checked. */
export function CartSizePicker({
  variants,
  value,
  onChange,
}: {
  variants: readonly CartVariant[];
  /** Empty until a size is chosen. */
  value: string;
  onChange: (variantId: string) => void;
}) {
  const t = useTranslations('cartPage');
  const format = useFormatter();
  const name = useId();
  return (
    <SegmentedControl
      legend={t('chooseSize')}
      name={name}
      options={variants.map((variant) => ({
        value: variant.id,
        label: format.number(variant.persons),
      }))}
      value={value}
      onChange={onChange}
      className="[&_legend]:mb-1.5 [&_legend]:text-xs [&_legend]:text-ink-muted [&>div]:rounded-md [&>div]:bg-rice-50 [&_label]:min-h-10 [&_label]:min-w-9 [&_label]:px-1.5 [&_label]:text-sm"
    />
  );
}
