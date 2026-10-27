import { InfoIcon } from '@phosphor-icons/react/ssr';
import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

import { setMenuForCart } from '@/components/menus/set-menu-card';
import { SetMenuOrder } from '@/components/menus/set-menu-order';
import { AlpanaDivider } from '@/components/site/alpana-divider';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { PlaceholderImage } from '@/components/ui/placeholder-image';
import { staticLocale } from '@/i18n/static-locale';
import { getSetMenu } from '@/lib/api/catalog';
import { formatTaka, toPaisa } from '@/lib/format';
import { Routes } from '@/lib/routes';

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const menu = await getSetMenu(staticLocale(locale), slug);
  if (!menu) return {};
  const t = await getTranslations({ locale, namespace: 'setMenu' });
  return { title: menu.name, description: menu.description ?? t('metaDescription') };
}

export default async function SetMenuPage({ params }: Props) {
  const { locale: segment, slug } = await params;
  const locale = staticLocale(segment);
  const menu = await getSetMenu(locale, slug);
  if (!menu?.isActive) notFound();
  const [t, shop, p] = await Promise.all([
    getTranslations({ locale, namespace: 'setMenu' }),
    getTranslations({ locale, namespace: 'shop' }),
    getTranslations({ locale, namespace: 'product' }),
  ]);
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
      <Breadcrumb
        items={[
          { label: shop('home'), href: Routes.home },
          { label: t('title'), href: Routes.setMenu },
          { label: menu.name },
        ]}
      />
      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
        {menu.imageUrl ? (
          <div className="relative aspect-[4/3] overflow-hidden rounded-md border border-line">
            <Image
              src={menu.imageUrl}
              alt={menu.name}
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        ) : (
          <PlaceholderImage />
        )}
        <div className="flex flex-col gap-6">
          <header className="flex flex-col gap-2">
            <h1 className="text-3xl font-semibold sm:text-4xl">{menu.name}</h1>
            <p className="text-2xl font-semibold text-primary tabular">
              {t('perPerson', { price: formatTaka(toPaisa(menu.pricePerPerson), locale) })}
            </p>
            <p className="text-ink-muted">{t('minQty', { count: menu.minQty })}</p>
          </header>
          {menu.description ? (
            <p className="whitespace-pre-line text-ink-muted">{menu.description}</p>
          ) : null}
          <section className="rounded-md border-4 border-double border-line-strong bg-surface p-5 text-center">
            <h2 className="text-xl font-semibold">{t('items')}</h2>
            <AlpanaDivider className="mx-auto mt-2 mb-3 max-w-36 opacity-80" />
            <ul className="flex flex-col gap-1.5 font-medium">
              {menu.items.map((item) => (
                <li key={item.id}>{item.name}</li>
              ))}
            </ul>
          </section>
          <SetMenuOrder menu={setMenuForCart(menu)} />
          <p className="flex items-start gap-2 text-sm text-ink-muted">
            <InfoIcon
              aria-hidden
              weight="duotone"
              className="mt-0.5 size-5 shrink-0 text-primary"
            />
            {p('deliveryLater')}
          </p>
        </div>
      </div>
    </div>
  );
}
