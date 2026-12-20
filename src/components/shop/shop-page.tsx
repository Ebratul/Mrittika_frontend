import { MagnifyingGlassIcon } from '@phosphor-icons/react/ssr';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';

import { AlpanaDivider } from '@/components/site/alpana-divider';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { buttonClasses } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Pagination } from '@/components/ui/pagination';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { getProducts, type ProductSummary } from '@/lib/api/catalog';
import { getCategories } from '@/lib/api/public';
import { Routes } from '@/lib/routes';
import {
  DEFAULT_FILTERS,
  hrefWith,
  PERSON_COUNTS,
  type ShopFilters,
  SINGLE_PERSON,
} from '@/lib/shop-filters';

import { CategoryPromo } from './category-promo';
import { CategoryStrip } from './category-strip';
import { ProductGrid } from './product-grid';
import { ShopFiltersPanel } from './shop-filters-panel';
import { ResultsFrame, ShopNavProvider } from './shop-nav';
import { ShopToolbar } from './shop-toolbar';

// A category with fewer dishes than this also shows favourites from the others, so the page is never half empty.
const SHORT_LISTING = 6;

interface ShopPageProps {
  locale: Locale;
  filters: ShopFilters;
  /** The page's own path without the locale; filter links stay on it. */
  pathname: string;
  title: string;
  intro?: ReactNode;
  category?: { slug: string; name: string; isDala: boolean } | null;
}

/** /shop, /category/[slug] and /search: one listing, scoped by category or search term. */
export async function ShopPage({
  locale,
  filters,
  pathname,
  title,
  intro,
  category = null,
}: ShopPageProps) {
  const [t, page, categories] = await Promise.all([
    getTranslations({ locale, namespace: 'shop' }),
    getProducts(locale, filters, category ? { category: category.slug } : {}),
    getCategories(locale),
  ]);
  // A dala category has no single dishes, and the other categories have no dala sizes.
  const personCounts =
    category === null
      ? PERSON_COUNTS
      : category.isDala
        ? PERSON_COUNTS.filter((count) => count !== SINGLE_PERSON)
        : [];
  const lastPage = page.meta.page >= page.meta.totalPages;
  const short = category !== null && page.meta.total > 0 && page.meta.total < SHORT_LISTING;
  const more: ProductSummary[] = short
    ? ((
        await getProducts(locale, { ...DEFAULT_FILTERS, sort: 'popular', pageSize: 12 }).catch(
          () => null,
        )
      )?.data
        .filter((product) => product.category.slug !== category.slug)
        .slice(0, 3) ?? [])
    : [];
  const crumbs = [
    { label: t('home'), href: Routes.home },
    ...(category ? [{ label: t('title'), href: Routes.shop }] : []),
    { label: title },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
      <Breadcrumb items={crumbs} />
      <header className="mt-4 mb-6 flex flex-col gap-2">
        <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
        {intro ? <div className="max-w-2xl text-ink-muted">{intro}</div> : null}
        <AlpanaDivider className="mt-2 max-w-48 opacity-70" />
      </header>

      <CategoryStrip locale={locale} categories={categories} current={category?.slug ?? null} />

      <ShopNavProvider filters={filters} pathname={pathname}>
        <div className="mt-6 grid gap-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start">
          <aside>
            <ShopFiltersPanel personCounts={personCounts} />
          </aside>
          <div className="flex min-w-0 flex-col gap-5">
            <ShopToolbar total={page.meta.total} />
            <ResultsFrame>
              {page.data.length === 0 ? (
                <EmptyState
                  icon={<MagnifyingGlassIcon weight="duotone" className="size-7" />}
                  title={t('emptyTitle')}
                  body={t('emptyBody')}
                  action={
                    <Link href={Routes.shop} className={buttonClasses('secondary')}>
                      {t('emptyAction')}
                    </Link>
                  }
                />
              ) : (
                <ProductGrid
                  products={page.data}
                  view={filters.view}
                  trailing={
                    category && lastPage ? (
                      <CategoryPromo locale={locale} isDala={category.isDala} />
                    ) : undefined
                  }
                />
              )}
            </ResultsFrame>
            <div className="flex justify-center">
              <Pagination
                page={page.meta.page}
                totalPages={page.meta.totalPages}
                hrefFor={(n) => hrefWith(pathname, { ...filters, page: n })}
              />
            </div>
            {more.length > 0 ? (
              <section aria-labelledby="more-to-try" className="mt-6 flex flex-col gap-5">
                <header className="flex flex-col gap-1">
                  <h2 id="more-to-try" className="text-2xl font-semibold">
                    {t('promo.moreTitle')}
                  </h2>
                  <p className="text-ink-muted">{t('promo.moreIntro')}</p>
                  <AlpanaDivider className="mt-1 max-w-40 opacity-70" />
                </header>
                <ProductGrid products={more} />
              </section>
            ) : null}
          </div>
        </div>
      </ShopNavProvider>
    </div>
  );
}
