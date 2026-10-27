import { BowlFoodIcon } from '@phosphor-icons/react/ssr';
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { getTranslations } from 'next-intl/server';

import { SetMenuCard } from '@/components/menus/set-menu-card';
import { AlpanaDivider } from '@/components/site/alpana-divider';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { EmptyState } from '@/components/ui/empty-state';
import { staticLocale } from '@/i18n/static-locale';
import { getSetMenus } from '@/lib/api/catalog';
import { Routes } from '@/lib/routes';

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'setMenu' });
  return { title: t('title'), description: t('metaDescription') };
}

export default async function SetMenusPage({ params }: Props) {
  // Rendered per request: the menus come from the API, which a build (CI, Docker) cannot reach.
  await connection();
  const locale = staticLocale((await params).locale);
  const [t, shop, menus] = await Promise.all([
    getTranslations({ locale, namespace: 'setMenu' }),
    getTranslations({ locale, namespace: 'shop' }),
    getSetMenus(locale),
  ]);
  const active = menus.filter((menu) => menu.isActive);
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
      <Breadcrumb items={[{ label: shop('home'), href: Routes.home }, { label: t('title') }]} />
      <header className="mt-4 mb-8 flex max-w-2xl flex-col gap-2">
        <h1 className="text-3xl font-semibold sm:text-4xl">{t('title')}</h1>
        <p className="text-ink-muted">{t('intro')}</p>
        <AlpanaDivider className="mt-2 max-w-48 opacity-70" />
      </header>
      {active.length === 0 ? (
        <EmptyState
          icon={<BowlFoodIcon weight="duotone" className="size-7" />}
          title={t('empty')}
        />
      ) : (
        <ul className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {active.map((menu) => (
            <li key={menu.id} className="flex [&>article]:w-full">
              <SetMenuCard locale={locale} menu={menu} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
