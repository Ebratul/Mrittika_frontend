import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

import { AccountOrderDetail } from '@/components/account/account-order-detail';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { staticLocale } from '@/i18n/static-locale';
import { Routes } from '@/lib/routes';

interface Props {
  params: Promise<{ locale: string; orderNo: string }>;
}

const ORDER_NO = /^MCS-\d{6,}$/;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, orderNo } = await params;
  const t = await getTranslations({ locale, namespace: 'account' });
  return {
    title: t('orderTitle', { orderNo: decodeURIComponent(orderNo) }),
    robots: { index: false },
  };
}

export default async function AccountOrderPage({ params }: Props) {
  const { locale: segment, orderNo: raw } = await params;
  const locale = staticLocale(segment);
  const orderNo = decodeURIComponent(raw);
  if (!ORDER_NO.test(orderNo)) notFound();
  const [t, shop] = await Promise.all([
    getTranslations({ locale, namespace: 'account' }),
    getTranslations({ locale, namespace: 'shop' }),
  ]);
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
      <Breadcrumb
        items={[
          { label: shop('home'), href: Routes.home },
          { label: t('title'), href: Routes.account },
          { label: orderNo },
        ]}
      />
      <h1 className="mt-4 mb-6 text-3xl font-semibold tabular sm:text-4xl">
        {t('orderTitle', { orderNo })}
      </h1>
      <AccountOrderDetail orderNo={orderNo} />
    </div>
  );
}
