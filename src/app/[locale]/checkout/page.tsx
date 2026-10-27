import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';

import { CheckoutFlow } from '@/components/checkout/checkout-flow';
import { AlpanaDivider } from '@/components/site/alpana-divider';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Skeleton } from '@/components/ui/skeleton';
import { staticLocale } from '@/i18n/static-locale';
import { Routes } from '@/lib/routes';

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'checkout' });
  return { title: t('title'), robots: { index: false } };
}

export default async function CheckoutPage({ params }: Props) {
  const locale = staticLocale((await params).locale);
  const [t, cart, shop] = await Promise.all([
    getTranslations({ locale, namespace: 'checkout' }),
    getTranslations({ locale, namespace: 'cartPage' }),
    getTranslations({ locale, namespace: 'shop' }),
  ]);
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
      <Breadcrumb
        items={[
          { label: shop('home'), href: Routes.home },
          { label: cart('title'), href: Routes.cart },
          { label: t('title') },
        ]}
      />
      <header className="mt-4 mb-8 flex max-w-2xl flex-col gap-2">
        <h1 className="text-3xl font-semibold sm:text-4xl">{t('title')}</h1>
        <p className="text-ink-muted">{t('intro')}</p>
        <AlpanaDivider className="mt-2 max-w-48 opacity-70" />
      </header>
      {/* The step lives in the URL, which a static page only reads in the browser. */}
      <Suspense fallback={<Skeleton className="h-96" />}>
        <CheckoutFlow />
      </Suspense>
    </div>
  );
}
