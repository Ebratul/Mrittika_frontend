import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';

import { AlpanaRosette } from '@/components/site/alpana-rosette';
import { BrandMark } from '@/components/site/brand-mark';

/** Sign-in and password pages: the brand on a dark clay panel, the form on paper beside it. */
export function AuthFrame({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: ReactNode;
}) {
  const t = useTranslations('adminShell');
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="paper-grain relative hidden flex-col justify-between overflow-hidden bg-earth-900 p-10 text-rice-50 lg:flex">
        <div className="flex items-center gap-3">
          <BrandMark className="size-11 rounded-sm bg-rice-50 p-1" />
          <span className="font-display text-xl font-semibold">{t('brand')}</span>
        </div>
        <AlpanaRosette className="size-56 self-end text-clay-400 opacity-60" />
        <p className="max-w-sm text-lg text-rice-100">{t('authAside')}</p>
      </div>
      <div className="flex items-start justify-center px-4 py-12 sm:px-8 lg:items-center">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <BrandMark className="size-10" />
            <span className="font-display text-xl font-semibold">{t('brand')}</span>
          </div>
          <h1 className="text-3xl font-semibold">{title}</h1>
          <p className="mt-2 mb-6 text-ink-muted">{intro}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
