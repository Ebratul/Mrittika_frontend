import { UsersIcon } from '@phosphor-icons/react/ssr';
import { getTranslations } from 'next-intl/server';

import { AlpanaDivider } from '@/components/site/alpana-divider';
import type { Locale } from '@/i18n/routing';
import type { ProgramMenu } from '@/lib/api/catalog';
import { cn } from '@/lib/cn';
import { formatTaka, toPaisa } from '@/lib/format';

/** Each tier as a printed menu card: a double rule, the name set in the display face, items in a column. */
export async function ProgramMenuBoard({
  locale,
  menus,
}: {
  locale: Locale;
  menus: readonly ProgramMenu[];
}) {
  const t = await getTranslations({ locale, namespace: 'programMenu' });
  return (
    <ul className="grid gap-5 md:grid-cols-3">
      {menus.map((menu) => {
        const featured = menu.tier === 'STANDARD';
        return (
          <li key={menu.id} className="flex">
            <article
              aria-labelledby={`tier-${menu.id}`}
              className={cn(
                'flex w-full flex-col rounded-md border-4 border-double bg-surface p-6 text-center',
                featured ? 'border-primary' : 'border-line-strong',
              )}
            >
              <p className="text-xs font-semibold tracking-wide text-primary uppercase [html:lang(bn)_&]:tracking-normal">
                {t(`tiers.${menu.tier}`)}
              </p>
              <h2 id={`tier-${menu.id}`} className="mt-1 text-2xl font-semibold">
                {menu.name}
              </h2>
              <AlpanaDivider className="mx-auto mt-3 max-w-36 opacity-80" />
              {menu.description ? (
                <p className="mt-3 text-sm text-ink-muted">{menu.description}</p>
              ) : null}
              <ul className="my-5 flex flex-1 flex-col gap-2">
                {menu.items.map((item) => (
                  <li key={item.id} className="font-medium">
                    {item.name}
                  </li>
                ))}
              </ul>
              <div className="border-t border-dashed border-line pt-4">
                <p className="text-2xl font-semibold text-primary tabular">
                  {t('perHead', { price: formatTaka(toPaisa(menu.perHeadPrice), locale) })}
                </p>
                <p className="mt-1 flex items-center justify-center gap-1.5 text-sm text-ink-muted">
                  <UsersIcon aria-hidden weight="duotone" className="size-4" />
                  {t('minGuests', { count: menu.minGuests })}
                </p>
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
