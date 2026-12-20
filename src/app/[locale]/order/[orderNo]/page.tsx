import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Suspense } from 'react';

import { OrderSuccess } from '@/components/checkout/order-success';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { Skeleton } from '@/components/ui/skeleton';
import { staticLocale } from '@/i18n/static-locale';
import { getShellData } from '@/lib/api/public';
import { Routes } from '@/lib/routes';

interface Props {
  params: Promise<{ locale: string; orderNo: string }>;
}

const ORDER_NO = /^MCS-\d{6,}$/;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, orderNo } = await params;
  const t = await getTranslations({ locale, namespace: 'orderSuccess' });
  return { title: t('title', { orderNo: decodeURIComponent(orderNo) }), robots: { index: false } };
}

export default async function OrderPage({ params }: Props) {
  const { locale: segment, orderNo: raw } = await params;
  const locale = staticLocale(segment);
  const orderNo = decodeURIComponent(raw);
  if (!ORDER_NO.test(orderNo)) notFound();
  const [t, shop, { profile }] = await Promise.all([
    getTranslations({ locale, namespace: 'orderSuccess' }),
    getTranslations({ locale, namespace: 'shop' }),
    getShellData(locale),
  ]);
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
      <Breadcrumb
        items={[{ label: shop('home'), href: Routes.home }, { label: t('title', { orderNo }) }]}
      />
      <h1 className="mt-4 mb-6 text-3xl font-semibold tabular sm:text-4xl">
        {t('title', { orderNo })}
      </h1>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <OrderSuccess orderNo={orderNo} whatsapp={profile?.whatsapp ?? null} />
      </Suspense>
    </div>
  );
}
