'use client';

import {
  ChefHatIcon,
  FilePdfIcon,
  MapPinIcon,
  PhoneIcon,
  WhatsappLogoIcon,
} from '@phosphor-icons/react/ssr';
import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';

import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { StatusPill } from '@/components/admin/status-pill';
import { Button, buttonClasses } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { mapLink } from '@/lib/admin/orders/schedule';
import { PAYMENT_STATUS_TONE } from '@/lib/admin/orders/tones';
import { isOpenOrder } from '@/lib/admin/orders/transitions';
import type { AdminOrder } from '@/lib/admin/orders/types';
import { useOpenPdf } from '@/lib/admin/orders/use-open-pdf';
import { adminKeys } from '@/lib/admin/query-keys';
import { useStaffSession } from '@/lib/admin/staff-session';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { formatDateTime, formatTaka, toPaisa } from '@/lib/format';

import { OrderAuditCard } from './order-audit-card';
import { OrderChargesCard } from './order-charges-card';
import { customerHref } from './order-links';
import { OrderPaymentsCard } from './order-payments-card';
import { OrderRiderCard } from './order-rider-card';
import { OrderStatusCard } from './order-status-card';
import { Fact, Panel } from './panel';

function lineName(line: AdminOrder['items'][number], locale: Locale): string {
  const name = locale === 'en' && line.nameEn ? line.nameEn : line.nameBn;
  const variant =
    locale === 'en' ? (line.variantLabelEn ?? line.variantLabelBn) : line.variantLabelBn;
  return variant ? `${name} · ${variant}` : name;
}

function OrderDetail({ order }: { order: AdminOrder }) {
  const t = useTranslations('adminOrders');
  const locale = useLocale() as Locale;
  const { can } = useStaffSession();
  const pdf = useOpenPdf();
  const money = (value: string) => formatTaka(toPaisa(value), locale);

  return (
    <>
      <PageHeader
        title={t('detailTitle', { orderNo: order.orderNo })}
        description={t('placedOn', { date: formatDateTime(order.createdAt, locale) })}
        actions={
          <>
            <a
              href={order.whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses('secondary')}
            >
              <WhatsappLogoIcon aria-hidden weight="duotone" className="size-5" />
              {t('whatsapp')}
            </a>
            <Button
              variant="secondary"
              disabled={pdf.busy}
              onClick={() => {
                pdf.open({ kind: 'ticket', orderId: order.id });
              }}
            >
              <ChefHatIcon aria-hidden weight="duotone" className="size-5" />
              {t('kitchenTicket')}
            </Button>
            <Button
              variant="secondary"
              disabled={pdf.busy}
              onClick={() => {
                pdf.open({ kind: 'invoice', orderId: order.id });
              }}
            >
              <FilePdfIcon aria-hidden weight="duotone" className="size-5" />
              {t('invoice')}
            </Button>
          </>
        }
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="flex flex-col gap-4">
          <Panel title={t('customer')}>
            <dl className="flex flex-col gap-2">
              <Fact label={t('name')}>
                <Link
                  href={customerHref(order.customer.id)}
                  className="font-semibold text-primary underline-offset-2 hover:underline"
                >
                  {order.contactName}
                </Link>
              </Fact>
              <Fact label={t('phone')}>
                <a
                  href={`tel:${order.contactPhone}`}
                  className="inline-flex min-h-11 items-center gap-1 tabular text-primary underline-offset-2 hover:underline"
                >
                  <PhoneIcon aria-hidden weight="duotone" className="size-5" />
                  {order.contactPhone}
                </a>
              </Fact>
              <Fact label={t('address')}>
                <a
                  href={mapLink([order.address.line, order.address.landmark, order.zoneName])}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-start gap-1 text-primary underline-offset-2 hover:underline"
                >
                  <MapPinIcon aria-hidden weight="duotone" className="mt-0.5 size-5 shrink-0" />
                  <span>
                    {order.address.line}
                    {order.address.landmark ? ` (${order.address.landmark})` : ''}
                  </span>
                </a>
              </Fact>
              <Fact label={t('zone')}>{order.zoneName ?? '—'}</Fact>
              <Fact label={t('schedule')}>
                {order.scheduledAt ? formatDateTime(order.scheduledAt, locale) : t('noSchedule')}
              </Fact>
              <Fact label={t('sourceLabel')}>{t(`source.${order.source}`)}</Fact>
              <Fact label={t('intentLabel')}>
                {order.paymentIntent ? t(`intent.${order.paymentIntent}`) : '—'}
              </Fact>
              {order.notes ? <Fact label={t('notes')}>{order.notes}</Fact> : null}
            </dl>
          </Panel>

          <Panel
            title={t('items')}
            actions={
              <StatusPill tone={PAYMENT_STATUS_TONE[order.paymentStatus]}>
                {t(`paymentStatus.${order.paymentStatus}`)}
              </StatusPill>
            }
          >
            <table className="w-full text-sm">
              <caption className="sr-only">{t('items')}</caption>
              <thead className="text-left text-ink-muted">
                <tr>
                  <th scope="col" className="py-1 pr-2 font-semibold">
                    {t('item')}
                  </th>
                  <th scope="col" className="py-1 pr-2 text-right font-semibold">
                    {t('qty')}
                  </th>
                  <th scope="col" className="py-1 text-right font-semibold">
                    {t('lineTotal')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((line) => (
                  <tr key={line.id} className="border-t border-line">
                    <td className="py-2 pr-2">{lineName(line, locale)}</td>
                    <td className="py-2 pr-2 text-right tabular">{line.quantity}</td>
                    <td className="py-2 text-right tabular">{money(line.lineTotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="mt-3 flex flex-col gap-1 border-t border-line pt-3 text-sm tabular">
              {(
                [
                  ['subtotal', money(order.subtotal)],
                  ['discount', money(order.discount)],
                  [
                    'deliveryCharge',
                    order.deliveryCharge === null
                      ? t('chargePending')
                      : money(order.deliveryCharge),
                  ],
                  ['total', money(order.total)],
                  ['paid', money(order.paid)],
                  ['due', money(order.due)],
                ] as const
              ).map(([key, value]) => (
                <div
                  key={key}
                  className={
                    key === 'total' || key === 'due'
                      ? 'flex justify-between font-semibold'
                      : 'flex justify-between'
                  }
                >
                  <dt>{t(`totals.${key}`)}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </Panel>

          {can('payments:read') ? <OrderPaymentsCard order={order} /> : null}
        </div>

        <div className="flex flex-col gap-4">
          <OrderStatusCard order={order} />
          {can('orders:write') && isOpenOrder(order.status) ? (
            <OrderChargesCard
              key={`${order.deliveryCharge ?? ''}-${order.discount}`}
              order={order}
            />
          ) : null}
          <OrderRiderCard key={order.rider?.id ?? 'none'} order={order} />
          {can('audit:read') ? <OrderAuditCard orderId={order.id} /> : null}
        </div>
      </div>
    </>
  );
}

export function OrderDetailScreen({ id }: { id: string }) {
  const order = useQuery({
    queryKey: adminKeys.detail('orders', id),
    queryFn: async () =>
      unwrap(await adminApi.GET('/api/v1/admin/orders/{id}', { params: { path: { id } } })),
  });
  return <QueryState query={order}>{(data) => <OrderDetail order={data} />}</QueryState>;
}
