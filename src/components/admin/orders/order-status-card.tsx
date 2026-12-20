'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { StatusPill } from '@/components/admin/status-pill';
import { Button } from '@/components/ui/button';
import type { Locale } from '@/i18n/routing';
import { ORDER_STATUS_TONE } from '@/lib/admin/orders/tones';
import { allowedMoves } from '@/lib/admin/orders/transitions';
import type { AdminOrder } from '@/lib/admin/orders/types';
import { isStatusMove, useOrderCancel, useOrderMove } from '@/lib/admin/orders/use-order-actions';
import { useStaffSession } from '@/lib/admin/staff-session';
import { formatDateTime } from '@/lib/format';

import { Panel } from './panel';
import { ReasonDialog } from './reason-dialog';

/** The status history and the next steps this role may take. */
export function OrderStatusCard({ order }: { order: AdminOrder }) {
  const t = useTranslations('adminOrders');
  const status = useTranslations('adminCommon.orderStatus');
  const locale = useLocale() as Locale;
  const { can } = useStaffSession();
  const [cancelling, setCancelling] = useState(false);
  const move = useOrderMove();
  const cancel = useOrderCancel(() => {
    setCancelling(false);
  });
  const moves = allowedMoves(order.status, can);
  const blocker = (to: string) => {
    if (to === 'CONFIRMED' && order.deliveryChargePending) return t('needsCharge');
    if (to === 'OUT_FOR_DELIVERY' && !order.rider) return t('needsRider');
    return null;
  };

  return (
    <Panel
      title={t('timeline')}
      actions={
        <StatusPill tone={ORDER_STATUS_TONE[order.status]}>{status(order.status)}</StatusPill>
      }
    >
      {moves.length > 0 ? (
        <div className="mb-4 flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            {moves.map((to) =>
              to === 'CANCELLED' ? (
                <Button
                  key={to}
                  variant="danger"
                  onClick={() => {
                    setCancelling(true);
                  }}
                >
                  {t('cancelOrder')}
                </Button>
              ) : (
                <Button
                  key={to}
                  disabled={move.isPending || blocker(to) !== null}
                  onClick={() => {
                    if (isStatusMove(to)) move.mutate({ id: order.id, to });
                  }}
                >
                  {t('moveTo', { status: status(to) })}
                </Button>
              ),
            )}
          </div>
          {moves
            .map((to) => blocker(to))
            .filter(Boolean)
            .map((text) => (
              <p key={text} className="text-sm text-turmeric-900">
                {text}
              </p>
            ))}
        </div>
      ) : null}
      {order.cancelReason ? (
        <p className="mb-3 rounded-sm bg-red-50 px-3 py-2 text-sm text-red-700">
          {t('cancelReasonShown', { reason: order.cancelReason })}
        </p>
      ) : null}
      <ol className="flex flex-col gap-3 border-l-2 border-line pl-4">
        {order.history.some((entry) => entry.fromStatus === null) ? null : (
          <li>
            <p className="text-sm font-semibold">{t('placed')}</p>
            <p className="text-xs text-ink-muted">
              {formatDateTime(order.createdAt, locale)} ·{' '}
              {order.createdBy?.name ?? t(`source.${order.source}`)}
            </p>
          </li>
        )}
        {order.history.map((entry) => (
          <li key={`${entry.at}-${entry.toStatus}`}>
            <p className="text-sm font-semibold">{status(entry.toStatus)}</p>
            <p className="text-xs text-ink-muted">
              {formatDateTime(entry.at, locale)} · {entry.changedBy?.name ?? '—'}
            </p>
            {entry.note ? <p className="text-sm">{entry.note}</p> : null}
          </li>
        ))}
      </ol>
      <ReasonDialog
        open={cancelling}
        title={t('cancelTitle', { orderNo: order.orderNo })}
        body={t('cancelBody')}
        confirmLabel={t('cancelOrder')}
        busy={cancel.isPending}
        onConfirm={(reason) => {
          cancel.mutate({ id: order.id, reason });
        }}
        onClose={() => {
          setCancelling(false);
        }}
      />
    </Panel>
  );
}
