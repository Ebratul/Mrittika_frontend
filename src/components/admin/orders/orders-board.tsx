'use client';

import {
  DndContext,
  type DragEndEvent,
  type DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { ArrowRightIcon, DotsSixVerticalIcon } from '@phosphor-icons/react/ssr';
import { useLocale, useTranslations } from 'next-intl';
import { type ReactNode, useState } from 'react';

import { StatusPill } from '@/components/admin/status-pill';
import { useToast } from '@/components/ui/toast';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { ORDER_STATUS_TONE, PAYMENT_STATUS_TONE } from '@/lib/admin/orders/tones';
import { allowedMoves, canMove } from '@/lib/admin/orders/transitions';
import { type AdminOrderRow, ORDER_STATUSES, type OrderStatus } from '@/lib/admin/orders/types';
import { isStatusMove, useOrderCancel, useOrderMove } from '@/lib/admin/orders/use-order-actions';
import { useStaffSession } from '@/lib/admin/staff-session';
import { cn } from '@/lib/cn';
import { formatDateTime, formatTaka, toPaisa } from '@/lib/format';

import { orderHref } from './order-links';
import { ReasonDialog } from './reason-dialog';

interface CardProps {
  order: AdminOrderRow;
  draggable: boolean;
  onAdvance: ((to: OrderStatus) => void) | null;
}

function BoardCard({ order, draggable, onAdvance }: CardProps) {
  const t = useTranslations('adminOrders');
  const status = useTranslations('adminCommon.orderStatus');
  const common = useTranslations('adminCommon');
  const locale = useLocale() as Locale;
  const { can } = useStaffSession();
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, isDragging } =
    useDraggable({ id: order.id, data: { status: order.status }, disabled: !draggable });
  const next = allowedMoves(order.status, can).find((move) => move !== 'CANCELLED');
  return (
    <li
      ref={setNodeRef}
      style={{
        transform: transform
          ? `translate3d(${String(Math.round(transform.x))}px, ${String(Math.round(transform.y))}px, 0)`
          : undefined,
      }}
      className={cn(
        'flex gap-1 rounded-sm border border-line bg-surface p-2 text-sm',
        isDragging && 'relative z-20 shadow-overlay',
      )}
    >
      {draggable ? (
        <button
          type="button"
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label={common('dragHandle', { name: order.orderNo })}
          className="flex w-8 shrink-0 cursor-grab touch-none items-center justify-center text-ink-muted hover:text-ink active:cursor-grabbing"
        >
          <DotsSixVerticalIcon aria-hidden weight="bold" className="size-5" />
        </button>
      ) : null}
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <Link
            href={orderHref(order.id)}
            className="font-semibold tabular text-primary underline-offset-2 hover:underline"
          >
            {order.orderNo}
          </Link>
          <span className="tabular">{formatTaka(toPaisa(order.total), locale)}</span>
        </div>
        <p className="truncate">{order.contactName}</p>
        <p className="text-xs text-ink-muted">
          {order.scheduledAt ? formatDateTime(order.scheduledAt, locale) : t('noSchedule')}
          {order.zoneName ? ` · ${order.zoneName}` : ''}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-1">
          <StatusPill tone={PAYMENT_STATUS_TONE[order.paymentStatus]}>
            {t(`paymentStatus.${order.paymentStatus}`)}
          </StatusPill>
          {order.deliveryChargePending ? (
            <StatusPill tone="warning">{t('chargePending')}</StatusPill>
          ) : null}
          {order.riderName ? <span className="text-xs">{order.riderName}</span> : null}
        </div>
        {next && onAdvance ? (
          <button
            type="button"
            onClick={() => {
              onAdvance(next);
            }}
            className="mt-2 inline-flex min-h-11 items-center gap-1 rounded-sm px-2 text-xs font-semibold text-primary hover:bg-tint"
          >
            <ArrowRightIcon aria-hidden className="size-4" />
            {t('board.moveTo', { status: status(next) })}
          </button>
        ) : null}
      </div>
    </li>
  );
}

function BoardColumn({
  status,
  orders,
  count,
  highlight,
  children,
}: {
  status: OrderStatus;
  orders: number;
  count: number | undefined;
  highlight: 'none' | 'allowed' | 'blocked';
  children: ReactNode;
}) {
  const label = useTranslations('adminCommon.orderStatus');
  const t = useTranslations('adminOrders.board');
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <section
      ref={setNodeRef}
      aria-label={label(status)}
      className={cn(
        'flex w-72 shrink-0 flex-col gap-2 rounded-md border bg-rice-50 p-2 transition-colors',
        highlight === 'allowed' ? 'border-primary' : 'border-line',
        highlight === 'blocked' && 'opacity-55',
        isOver && highlight === 'allowed' && 'bg-tint',
      )}
    >
      <header className="flex items-center justify-between gap-2 px-1">
        <StatusPill tone={ORDER_STATUS_TONE[status]}>{label(status)}</StatusPill>
        <span className="text-xs text-ink-muted tabular">
          {count !== undefined && count > orders
            ? t('shownOf', { shown: orders, total: count })
            : orders}
        </span>
      </header>
      <ul className="flex flex-col gap-2">{children}</ul>
    </section>
  );
}

/**
 * Orders by status. A card can be dropped only on a column its role may move it to (business rules §2.3);
 * moving to Cancelled asks for the reason first.
 */
export function OrdersBoard({
  orders,
  counts,
}: {
  orders: readonly AdminOrderRow[];
  counts: Partial<Record<OrderStatus, number>> | undefined;
}) {
  const t = useTranslations('adminOrders');
  const common = useTranslations('adminCommon');
  const status = useTranslations('adminCommon.orderStatus');
  const toast = useToast();
  const { can } = useStaffSession();
  const [dragFrom, setDragFrom] = useState<OrderStatus | null>(null);
  const [cancelling, setCancelling] = useState<AdminOrderRow | null>(null);
  const move = useOrderMove();
  const cancel = useOrderCancel(() => {
    setCancelling(null);
  });
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  );
  const byId = new Map(orders.map((order) => [order.id, order]));
  const nameOf = (id: string | number) => byId.get(String(id))?.orderNo ?? '';

  const request = (order: AdminOrderRow, to: OrderStatus) => {
    if (!canMove(order.status, to, can)) {
      toast(t('board.notAllowed', { status: status(to) }), 'danger');
      return;
    }
    if (to === 'CANCELLED') setCancelling(order);
    else if (isStatusMove(to)) move.mutate({ id: order.id, to });
  };

  const onDragStart = ({ active }: DragStartEvent) => {
    setDragFrom(byId.get(String(active.id))?.status ?? null);
  };
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    setDragFrom(null);
    const order = byId.get(String(active.id));
    if (!order || !over || over.id === order.status) return;
    request(order, over.id as OrderStatus);
  };

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={pointerWithin}
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        onDragCancel={() => {
          setDragFrom(null);
        }}
        accessibility={{
          screenReaderInstructions: { draggable: t('board.instructions') },
          announcements: {
            onDragStart: ({ active }) => common('dragStart', { name: nameOf(active.id) }),
            onDragOver: ({ active, over }) =>
              over
                ? t('board.over', { name: nameOf(active.id), status: status(String(over.id)) })
                : undefined,
            onDragEnd: ({ active, over }) =>
              over
                ? t('board.dropped', { name: nameOf(active.id), status: status(String(over.id)) })
                : undefined,
            onDragCancel: ({ active }) => common('dragCancel', { name: nameOf(active.id) }),
          },
        }}
      >
        <div className="flex gap-3 overflow-x-auto pb-2">
          {ORDER_STATUSES.map((column) => {
            const rows = orders.filter((order) => order.status === column);
            const highlight =
              dragFrom === null || dragFrom === column
                ? 'none'
                : canMove(dragFrom, column, can)
                  ? 'allowed'
                  : 'blocked';
            return (
              <BoardColumn
                key={column}
                status={column}
                orders={rows.length}
                count={counts?.[column]}
                highlight={highlight}
              >
                {rows.map((order) => (
                  <BoardCard
                    key={order.id}
                    order={order}
                    draggable={allowedMoves(order.status, can).length > 0}
                    onAdvance={(to) => {
                      request(order, to);
                    }}
                  />
                ))}
              </BoardColumn>
            );
          })}
        </div>
      </DndContext>
      <ReasonDialog
        open={cancelling !== null}
        title={t('cancelTitle', { orderNo: cancelling?.orderNo ?? '' })}
        body={t('cancelBody')}
        confirmLabel={t('cancelOrder')}
        busy={cancel.isPending}
        onConfirm={(reason) => {
          if (cancelling) cancel.mutate({ id: cancelling.id, reason });
        }}
        onClose={() => {
          setCancelling(null);
        }}
      />
    </>
  );
}
