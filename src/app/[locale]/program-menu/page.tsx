import { UsersThreeIcon } from '@phosphor-icons/react/ssr';
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { getTranslations } from 'next-intl/server';

import { BookingPlanner } from '@/components/menus/booking-planner';
import { ProgramMenuBoard } from '@/components/menus/program-menu-board';
import { AlpanaDivider } from '@/components/site/alpana-divider';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { EmptyState } from '@/components/ui/empty-state';
import { staticLocale } from '@/i18n/static-locale';
import { getProgramMenus } from '@/lib/api/catalog';
import { getBusinessProfile } from '@/lib/api/public';
import { Routes } from '@/lib/routes';

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'programMenu' });
  return { title: t('title'), description: t('metaDescription') };
}

export default async function ProgramMenuPage({ params }: Props) {
  // Rendered per request: the menus come from the API, which a build (CI, Docker) cannot reach.
  await connection();
  const locale = staticLocale((await params).locale);
  const [t, b, shop, menus, profile] = await Promise.all([
    getTranslations({ locale, namespace: 'programMenu' }),
    getTranslations({ locale, namespace: 'booking' }),
    getTranslations({ locale, namespace: 'shop' }),
    getProgramMenus(locale),
    // The WhatsApp follow-up link is a nicety; the booking works without it.
    getBusinessProfile(locale).catch(() => null),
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
          icon={<UsersThreeIcon weight="duotone" className="size-7" />}
          title={t('empty')}
        />
      ) : (
        <>
          <ProgramMenuBoard locale={locale} menus={active} />
          <section className="mt-14" aria-labelledby="booking-heading">
            <h2 id="booking-heading" className="text-2xl font-semibold sm:text-3xl">
              {b('title')}
            </h2>
            <p className="mt-2 max-w-2xl text-ink-muted">{b('intro')}</p>
            <AlpanaDivider className="mt-3 mb-6 max-w-48 opacity-70" />
            <BookingPlanner
              tiers={active.map(({ id, name, perHeadPrice, minGuests }) => ({
                id,
                name,
                perHeadPrice,
                minGuests,
              }))}
              whatsapp={profile?.whatsapp ?? null}
            />
          </section>
        </>
      )}
    </div>
  );
}
