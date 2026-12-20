import type { paths } from '@/lib/api/schema';

type JsonOf<T> = T extends { content: { 'application/json': infer Body } } ? Body : never;
type Get<P extends keyof paths> = paths[P] extends { get: { responses: { 200: infer R } } }
  ? JsonOf<R>
  : never;
type Body<P extends keyof paths, M extends 'post' | 'put' | 'patch'> =
  paths[P] extends Record<M, { requestBody?: infer R }> ? JsonOf<NonNullable<R>> : never;

export type AdminOrderPage = Get<'/api/v1/admin/orders'>;
export type AdminOrderRow = AdminOrderPage['data'][number];
export type AdminOrder = Get<'/api/v1/admin/orders/{id}'>;
export type AdminOrderLine = AdminOrder['items'][number];
export type OrderPayment = AdminOrder['payments'][number];
export type OrderStatus = AdminOrder['status'];
export type PaymentStatus = AdminOrder['paymentStatus'];
export type OrderSource = AdminOrder['source'];
export type PaymentMethod = OrderPayment['method'];
export type PaymentIntent = NonNullable<AdminOrder['paymentIntent']>;
export type OrderListQuery = NonNullable<
  paths['/api/v1/admin/orders']['get']['parameters']['query']
>;
export type OrderCreate = Body<'/api/v1/admin/orders', 'post'>;
export type ManualSource = OrderCreate['source'];
export type PaymentCreate = Body<'/api/v1/admin/orders/{id}/payments', 'post'>;
export type StatusMove = Body<'/api/v1/admin/orders/{id}/status', 'post'>['to'];

export type AdminBookingPage = Get<'/api/v1/admin/bookings'>;
export type AdminBooking = Get<'/api/v1/admin/bookings/{id}'>;
export type BookingStatus = AdminBooking['status'];
export type BookingEventType = AdminBooking['eventType'];
export type BookingCalendarDay = Get<'/api/v1/admin/bookings/calendar'>[number];

export type AdminCustomerPage = Get<'/api/v1/admin/customers'>;
export type AdminCustomerRow = AdminCustomerPage['data'][number];
export type AdminCustomer = Get<'/api/v1/admin/customers/{id}'>;

export type KitchenOrder = Get<'/api/v1/kitchen/orders'>[number];
export type RiderDelivery = Get<'/api/v1/rider/deliveries'>[number];
export type AuditEntry = Get<'/api/v1/admin/audit'>['data'][number];
export type PublicZone = Get<'/api/v1/delivery-zones'>[number];

export const ORDER_STATUSES = [
  'PENDING_CONFIRMATION',
  'CONFIRMED',
  'PREPARING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
] as const satisfies readonly OrderStatus[];

export const PAYMENT_STATUSES = [
  'UNPAID',
  'PARTIAL',
  'PAID',
  'REFUNDED',
] as const satisfies readonly PaymentStatus[];

export const ORDER_SOURCES = [
  'WEB',
  'PHONE',
  'WHATSAPP',
  'ADMIN',
] as const satisfies readonly OrderSource[];

export const MANUAL_SOURCES = [
  'PHONE',
  'WHATSAPP',
  'ADMIN',
] as const satisfies readonly ManualSource[];

export const PAYMENT_METHODS = [
  'CASH',
  'BKASH',
  'NAGAD',
  'BANK',
] as const satisfies readonly PaymentMethod[];

export const PAYMENT_INTENTS = [
  'COD',
  'BKASH',
  'NAGAD',
] as const satisfies readonly PaymentIntent[];

export const BOOKING_STATUSES = [
  'REQUESTED',
  'QUOTED',
  'CONFIRMED',
  'COMPLETED',
  'CANCELLED',
] as const satisfies readonly BookingStatus[];
