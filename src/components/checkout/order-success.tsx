'use client';

import {
  CheckCircleIcon,
  MapPinIcon,
  ShoppingBagIcon,
  WhatsappLogoIcon,
} from '@phosphor-icons/react/ssr';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';

import { OrderStatus } from '@/components/track/order-status';
import { TrackOrder } from '@/components/track/track-order';
import { buttonClasses } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { useHydrated } from '@/lib/cart';
import { paymentOutcome } from '@/lib/checkout/bkash';
import { lastOrderPhone } from '@/lib/checkout/order-lines';
import { fetchTrackedOrder } from '@/lib/checkout/queries';
import { whatsappHref } from '@/lib/contact';
import { Routes } from '@/lib/routes';

import { BkashPayment, PaymentNotice } from './bkash-payment';

/** Right after checkout the phone is still in this tab, so the order shows at once; otherwise tracking asks for it. */
export function OrderSuccess({ orderNo, whatsapp }: { orderNo: string; whatsapp: string | null }) {
  const t = useTranslations('orderSuccess');
  const locale = useLocale() as Locale;
  const hydrated = useHydrated();
  const outcome = paymentOutcome(useSearchParams().get('payment'));
  const phone = hydrated ? lastOrderPhone(orderNo) : null;

  const order = useQuery({
    queryKey: ['track', orderNo, phone, locale],
    enabled: phone !== null,
    queryFn: ({ signal }) => (phone ? fetchTrackedOrder(orderNo, phone, locale, signal) : null),
  });

  const trackUrl =
    typeof window === 'undefined'
      ? ''
      : new URL(`/${locale}${Routes.trackOrder(orderNo)}`, window.location.origin).toString();
  const shareText = t('whatsappText', { orderNo, url: trackUrl });
  const shareHref = `${whatsapp ? whatsappHref(whatsapp) : 'https://wa.me/'}?text=${encodeURIComponent(shareText)}`;

  if (!hydrated) return <Skeleton className="h-96" />;

  return (
    <div className="flex flex-col gap-8">
      {outcome ? <PaymentNotice outcome={outcome} /> : null}
      <section className="flex flex-col items-start gap-3 rounded-md border border-leaf-200 bg-leaf-50 p-6">
        <CheckCircleIcon aria-hidden weight="duotone" className="size-10 text-success" />
        <h2 className="text-2xl font-semibold">{t('heading')}</h2>
        <p>{t('body', { orderNo })}</p>
        <p className="text-sm">{t('deliveryPending')}</p>
        <div className="flex flex-wrap gap-2">
          <Link href={Routes.trackOrder(orderNo)} className={buttonClasses('primary')}>
            <MapPinIcon aria-hidden weight="duotone" className="size-5" />
            {t('track')}
          </Link>
          <a
            href={shareHref}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClasses('secondary')}
          >
            <WhatsappLogoIcon aria-hidden weight="duotone" className="size-5" />
            {whatsapp ? t('whatsappUs') : t('whatsappShare')}
          </a>
          <Link href={Routes.shop} className={buttonClasses('ghost')}>
            <ShoppingBagIcon aria-hidden weight="duotone" className="size-5" />
            {t('continue')}
          </Link>
        </div>
      </section>

      {phone === null ? (
        <section className="flex flex-col gap-3">
          <p className="text-ink-muted">{t('needPhone')}</p>
          <TrackOrder initialOrderNo={orderNo} />
        </section>
      ) : order.isPending ? (
        <Skeleton className="h-64" />
      ) : order.data ? (
        <>
          <BkashPayment order={order.data} phone={phone} />
          <OrderStatus order={order.data} />
        </>
      ) : (
        <p role="alert" className="text-danger">
          {t('loadFailed')}
        </p>
      )}
    </div>
  );
}
