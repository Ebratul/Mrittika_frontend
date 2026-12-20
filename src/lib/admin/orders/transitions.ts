import type { StaffPermission } from '@/lib/admin/permissions';

import type { OrderStatus } from './types';

/** Business rules §2.3; the API rejects anything else. Cancelling is its own action with a reason. */
const FORWARD: Readonly<Record<OrderStatus, OrderStatus | null>> = {
  PENDING_CONFIRMATION: 'CONFIRMED',
  CONFIRMED: 'PREPARING',
  PREPARING: 'OUT_FOR_DELIVERY',
  OUT_FOR_DELIVERY: 'DELIVERED',
  DELIVERED: null,
  CANCELLED: null,
};

export function isOpenOrder(status: OrderStatus): boolean {
  return status !== 'DELIVERED' && status !== 'CANCELLED';
}

export type Can = (permission: StaffPermission) => boolean;

/**
 * The moves this staff member may make from `status`, as the API decides them: orders:write makes every legal move,
 * orders:prepare alone only starts cooking (through the kitchen route).
 */
export function allowedMoves(status: OrderStatus, can: Can): OrderStatus[] {
  const next = FORWARD[status];
  if (can('orders:write'))
    return [...(next ? [next] : []), ...(isOpenOrder(status) ? (['CANCELLED'] as const) : [])];
  if (status === 'CONFIRMED' && can('orders:prepare')) return ['PREPARING'];
  return [];
}

export function canMove(from: OrderStatus, to: OrderStatus, can: Can): boolean {
  return allowedMoves(from, can).includes(to);
}
