import { CookingPotIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';

import { cn } from '@/lib/cn';

/** Stands in until the owner's photos are uploaded; it says so, rather than showing a made-up dish. */
export function PlaceholderImage({ className }: { className?: string }) {
  const t = useTranslations('common');
  return (
    <div
      role="img"
      aria-label={t('placeholderImage')}
      className={cn(
        'flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-md bg-rice-100 text-rice-700',
        className,
      )}
    >
      <CookingPotIcon aria-hidden weight="duotone" className="size-10" />
      <span aria-hidden className="text-sm font-medium">
        {t('placeholderImage')}
      </span>
    </div>
  );
}
