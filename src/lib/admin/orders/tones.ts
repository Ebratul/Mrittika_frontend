import type { StatusTone } from '@/components/admin/status-pill';

import type { BookingStatus, OrderStatus, PaymentStatus } from './types';

export const ORDER_STATUS_TONE: Record<OrderStatus, StatusTone> = {
  PENDING_CONFIRMATION: 'warning',
  CONFIRMED: 'info',
  PREPARING: 'info',
  OUT_FOR_DELIVERY: 'info',
  DELIVERED: 'success',
  CANCELLED: 'neutral',
};

export const PAYMENT_STATUS_TONE: Record<PaymentStatus, StatusTone> = {
  UNPAID: 'warning',
  PARTIAL: 'info',
  PAID: 'success',
  REFUNDED: 'neutral',
};

export const BOOKING_STATUS_TONE: Record<BookingStatus, StatusTone> = {
  REQUESTED: 'warning',
  QUOTED: 'info',
  CONFIRMED: 'success',
  COMPLETED: 'success',
  CANCELLED: 'neutral',
};
