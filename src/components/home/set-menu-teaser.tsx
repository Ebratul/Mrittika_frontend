import Image from 'next/image';
import { useTranslations } from 'next-intl';

import { buttonClasses } from '@/components/ui/button';
import { PlaceholderImage } from '@/components/ui/placeholder-image';
import { PriceText } from '@/components/ui/price-text';
import { Link } from '@/i18n/navigation';
import type { SetMenu } from '@/lib/api/content';
import { toPaisa } from '@/lib/format';
import { Routes } from '@/lib/routes';

export function SetMenuTeaser({ menus }: { menus: readonly SetMenu[] }) {
  const t = useTranslations('home.setMenu');
  if (menus.length === 0) return null;
  const pictured = menus.find((menu) => menu.imageUrl);
  return (
    <section
      aria-labelledby="set-menu-title"
      className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:pb-20"
    >
      <div className="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:items-center lg:gap-14">
        {pictured?.imageUrl ? (
          <div className="relative hidden aspect-[4/5] overflow-hidden rounded-md lg:block">
            <Image
              src={pictured.imageUrl}
              alt={pictured.name}
              fill
              sizes="(min-width: 1024px) 36vw, 1px"
              className="object-cover"
            />
          </div>
        ) : (
          <PlaceholderImage className="hidden aspect-[4/5] lg:flex" />
        )}
        <div>
          <h2 id="set-menu-title" className="text-3xl font-semibold text-ink sm:text-4xl">
            {t('title')}
          </h2>
          <p className="mt-2 max-w-xl text-lg text-ink-muted">{t('body')}</p>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {menus.map((menu) => (
              <li key={menu.id} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-4">
                <span className="text-xl font-semibold text-ink">{menu.name}</span>
                <span className="text-sm text-ink-muted">
                  {t('items', { count: menu.items.length })} · {t('minQty', { count: menu.minQty })}
                </span>
                <span className="ml-auto flex items-baseline gap-1.5">
                  <PriceText paisa={toPaisa(menu.pricePerPerson)} className="text-lg" />
                  <span className="text-sm text-ink-muted">{t('perPerson')}</span>
                </span>
              </li>
            ))}
          </ul>
          <Link href={Routes.setMenu} className={buttonClasses('secondary', 'lg', 'mt-6')}>
            {t('cta')}
          </Link>
        </div>
      </div>
    </section>
  );
}
