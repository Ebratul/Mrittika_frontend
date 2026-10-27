'use client';

import { CheckIcon, ClockIcon, XCircleIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';

import type { ProductSummary } from '@/lib/api/catalog';
import { cn } from '@/lib/cn';

/** Whether a dish can be ordered now, said in words and an icon, never by colour alone. */
export function StockStatus({
  status,
  className,
}: {
  status: ProductSummary['stockStatus'];
  className?: string;
}) {
  const t = useTranslations('shop');
  const p = useTranslations('product');
  const line = 'flex items-center gap-1.5 text-sm font-semibold';
  if (status === 'OUT_OF_STOCK')
    return (
      <p className={cn(line, 'text-danger', className)}>
        <XCircleIcon aria-hidden weight="duotone" className="size-4.5" />
        {p('outOfStock')}
      </p>
    );
  if (status === 'PREORDER')
    return (
      <p className={cn(line, 'text-ink', className)}>
        <ClockIcon aria-hidden weight="duotone" className="size-4.5 text-accent" />
        {t('card.preorder')}
      </p>
    );
  return (
    <p className={cn(line, 'text-success', className)}>
      <CheckIcon aria-hidden weight="bold" className="size-4" />
      {p('inStock')}
    </p>
  );
}
