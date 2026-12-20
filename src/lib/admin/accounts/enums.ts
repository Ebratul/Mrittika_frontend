import type {
  ExpenseCategoryCode,
  ManualMovementType,
  PaymentMethod,
  PurchaseCategory,
  RecurringFrequency,
  StockUnit,
} from './types';

/** The Daily Accounts purchase columns, in the owner's sheet order (business-rules §4.2). */
export const PURCHASE_CATEGORIES = [
  'GROCERY',
  'CHICKEN',
  'BEEF',
  'VURI',
  'KOLIJA',
  'KACHCHI',
  'LEG_ROAST',
  'MUTTON',
  'FISH',
  'SHUTKI',
  'VEGETABLE',
  'EGG',
  'DOI',
  'DALA',
  'PACKAGING',
] as const satisfies readonly PurchaseCategory[];

export const EXPENSE_CATEGORIES = [
  'MARKETING',
  'DAILY_COST',
  'GAS',
  'TRANSPORT',
  'SNACKS',
  'UTILITIES',
  'RIDER',
  'OTHER',
] as const satisfies readonly ExpenseCategoryCode[];

export const STOCK_UNITS = [
  'KG',
  'PCS',
  'LITRE',
  'PACKET',
  'DOZEN',
] as const satisfies readonly StockUnit[];

export const PAYMENT_METHODS = [
  'CASH',
  'BKASH',
  'NAGAD',
  'BANK',
] as const satisfies readonly PaymentMethod[];

export const RECURRING_FREQUENCIES = [
  'DAILY',
  'MONTHLY',
] as const satisfies readonly RecurringFrequency[];

export const MOVEMENT_TYPES = [
  'CONSUMPTION',
  'WASTE',
  'ADJUSTMENT',
  'OPENING',
] as const satisfies readonly ManualMovementType[];

/** Narrows a select's value to one of a closed set. */
export function oneOf<T extends string>(values: readonly T[], value: string): T | undefined {
  return values.find((candidate) => candidate === value);
}
