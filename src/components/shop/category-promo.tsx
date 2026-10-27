import { ArrowRightIcon, CookingPotIcon, UsersThreeIcon } from '@phosphor-icons/react/ssr';
import { getTranslations } from 'next-intl/server';

import { AlpanaRosette } from '@/components/site/alpana-rosette';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { Routes } from '@/lib/routes';

/**
 * Closes a short category listing: a dala listing points on to the program menu, any other one to the dalas,
 * so a category with two dishes still ends on something to do.
 */
export async function CategoryPromo({ locale, isDala }: { locale: Locale; isDala: boolean }) {
  const t = await getTranslations({ locale, namespace: 'shop.promo' });
  const key = isDala ? 'menu' : 'dala';
  const Icon = isDala ? UsersThreeIcon : CookingPotIcon;
  return (
    <Link
      href={isDala ? Routes.programMenu : Routes.dala}
      className="group relative flex h-full min-h-64 w-full flex-col justify-end gap-3 overflow-hidden rounded-md bg-gradient-to-br from-clay-600 via-clay-700 to-clay-900 p-6 text-rice-50 shadow-[0_4px_14px_-10px_rgb(46_33_26/0.3)] transition-[translate,box-shadow] duration-300 ease-calm hover:-translate-y-1 hover:shadow-[0_18px_36px_-20px_rgb(90_44_27/0.6)] sm:p-8"
    >
      <AlpanaRosette className="pointer-events-none absolute -top-16 -right-16 size-64 text-turmeric-300/15 transition-transform duration-700 ease-calm group-hover:rotate-45" />
      <span className="flex size-14 items-center justify-center rounded-full bg-rice-50/10 ring-1 ring-rice-50/20">
        <Icon aria-hidden weight="duotone" className="size-8 text-turmeric-200" />
      </span>
      <span className="text-sm font-semibold text-turmeric-200">{t(`${key}Eyebrow`)}</span>
      <span className="max-w-md font-display text-2xl leading-snug font-semibold">
        {t(`${key}Title`)}
      </span>
      <span className="max-w-md text-rice-100/85">{t(`${key}Body`)}</span>
      <span className="mt-2 inline-flex items-center gap-2 self-start rounded-sm bg-rice-50 px-4 py-2.5 text-sm font-semibold text-clay-800 transition-colors group-hover:bg-turmeric-100">
        {t(`${key}Action`)}
        <ArrowRightIcon
          aria-hidden
          weight="bold"
          className="size-4 transition-transform group-hover:translate-x-1"
        />
      </span>
    </Link>
  );
}
