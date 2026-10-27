import { HeartIcon, ShoppingBagIcon, UserCircleIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import type { Category } from '@/lib/api/public';
import { Routes } from '@/lib/routes';

import { BrandMark } from './brand-mark';
import { CategoryDrawer } from './category-drawer';
import { MainNav } from './main-nav';
import { SearchBox } from './search-box';
import { StickyHeader } from './sticky-header';

const action =
  'relative inline-flex size-11 items-center justify-center rounded-md text-ink transition-colors duration-200 ease-calm hover:bg-tint hover:text-primary';
const cartAction =
  'relative ml-1 inline-flex size-11 items-center justify-center rounded-md bg-primary text-on-primary transition-colors duration-200 ease-calm hover:bg-primary-hover';

export function SiteHeader({ categories }: { categories: readonly Category[] }) {
  const t = useTranslations('header');
  return (
    <StickyHeader>
      <div className="mx-auto grid max-w-7xl grid-cols-[auto_1fr_auto] items-center gap-x-6 gap-y-2 px-4 sm:px-6">
        <Link
          href={Routes.home}
          className="col-start-1 row-start-1 flex items-center gap-3 rounded-sm"
        >
          <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-tint ring-1 ring-clay-100 transition-[width,height] duration-200 ease-calm group-data-compact:size-10">
            <BrandMark className="size-9 transition-[width,height] duration-200 ease-calm group-data-compact:size-7" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-display text-xl font-semibold text-ink">{t('brand')}</span>
            <span className="text-xs font-semibold text-primary group-data-compact:hidden">
              {t('brandTagline')}
            </span>
          </span>
        </Link>
        <SearchBox className="col-span-3 row-start-2 w-full lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:max-w-xl lg:justify-self-center" />
        <div className="col-start-3 row-start-1 flex items-center gap-0.5">
          <Link
            href={Routes.account}
            aria-label={t('account')}
            title={t('account')}
            className={action}
          >
            <UserCircleIcon aria-hidden weight="duotone" className="size-6" />
          </Link>
          <Link href={Routes.wishlist} aria-label={t('wishlist', { count: 0 })} className={action}>
            <HeartIcon aria-hidden weight="duotone" className="size-6" />
          </Link>
          <Link href={Routes.cart} aria-label={t('cart', { count: 0 })} className={cartAction}>
            <ShoppingBagIcon aria-hidden weight="duotone" className="size-6" />
          </Link>
        </div>
      </div>
      <div className="mx-auto mt-3 max-w-7xl px-4 group-data-compact:mt-1 sm:px-6">
        <div className="flex items-center gap-2 lg:rounded-md lg:border lg:border-line lg:bg-surface lg:p-0.5">
          <CategoryDrawer categories={categories} />
          <MainNav />
        </div>
      </div>
    </StickyHeader>
  );
}
