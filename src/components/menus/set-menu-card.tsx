import Image from 'next/image';
import { getTranslations } from 'next-intl/server';

import { AlpanaDivider } from '@/components/site/alpana-divider';
import { PlaceholderImage } from '@/components/ui/placeholder-image';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import type { SetMenu } from '@/lib/api/catalog';
import { formatTaka, toPaisa } from '@/lib/format';
import { Routes } from '@/lib/routes';

import { SetMenuOrder } from './set-menu-order';

export function setMenuForCart(menu: SetMenu) {
  const { id, slug, name, nameBn, nameEn, pricePerPerson, minQty } = menu;
  return { id, slug, name, nameBn, nameEn, pricePerPerson, minQty };
}

/** A set menu laid out like a printed menu card: the items in a column, the per-person price under them. */
export async function SetMenuCard({ locale, menu }: { locale: Locale; menu: SetMenu }) {
  const t = await getTranslations({ locale, namespace: 'setMenu' });
  const href = Routes.setMenu + '/' + encodeURIComponent(menu.slug);
  return (
    <article className="flex flex-col overflow-hidden rounded-md border-4 border-double border-line-strong bg-surface">
      {menu.imageUrl ? (
        <div className="relative aspect-[4/3]">
          <Image
            src={menu.imageUrl}
            alt={menu.name}
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      ) : (
        <PlaceholderImage className="rounded-none" />
      )}
      <div className="flex flex-1 flex-col gap-4 p-5">
        <header className="text-center">
          <h2 className="text-2xl font-semibold">
            <Link href={href} className="hover:text-primary">
              {menu.name}
            </Link>
          </h2>
          <AlpanaDivider className="mx-auto mt-2 max-w-36 opacity-80" />
        </header>
        <ul className="flex flex-col gap-1.5 text-center font-medium">
          {menu.items.map((item) => (
            <li key={item.id}>{item.name}</li>
          ))}
        </ul>
        <p className="mt-auto border-t border-dashed border-line pt-3 text-center">
          <span className="text-xl font-semibold text-primary tabular">
            {t('perPerson', { price: formatTaka(toPaisa(menu.pricePerPerson), locale) })}
          </span>
          <span className="block text-sm text-ink-muted">
            {t('minQty', { count: menu.minQty })}
          </span>
        </p>
        <SetMenuOrder menu={setMenuForCart(menu)} compact />
        <Link
          href={href}
          className="self-center text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          {t('view')}
        </Link>
      </div>
    </article>
  );
}
