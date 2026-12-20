import type { FieldErrors, Resolver } from 'react-hook-form';
import { z } from 'zod';

import { normalizeBdPhone } from '@/lib/phone';

export const PAYMENT_INTENTS = ['COD', 'BKASH', 'NAGAD'] as const;
export type PaymentIntent = (typeof PAYMENT_INTENTS)[number];

/** Error messages are keys under `checkout.errors`; the form translates them. */
export const checkoutSchema = z
  .object({
    name: z.string().trim().min(2, 'name').max(80, 'nameLong'),
    phone: z.string().transform((value, context) => {
      const phone = normalizeBdPhone(value);
      if (phone) return phone;
      context.addIssue({ code: 'custom', message: 'phone' });
      return z.NEVER;
    }),
    zoneId: z.string().min(1, 'zone'),
    address: z.string().trim().min(5, 'address').max(300, 'addressLong'),
    landmark: z.string().trim().max(200, 'landmarkLong'),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date'),
    time: z.string().regex(/^\d{2}:\d{2}$/, 'time'),
    notes: z.string().trim().max(1000, 'notesLong'),
    paymentIntent: z.enum(PAYMENT_INTENTS, { message: 'payment' }),
    trxId: z.string().trim(),
    /** Follows the site's settings, not typed by anyone: bKash is then paid after ordering. */
    bkashOnline: z.boolean(),
  })
  .superRefine((values, context) => {
    if (needsTrxId(values) && !/^[A-Za-z0-9]{6,30}$/.test(values.trxId))
      context.addIssue({ code: 'custom', path: ['trxId'], message: 'trxId' });
  });

/** Money sent by hand is matched by its transaction id; cash and bKash's own page need none. */
export function needsTrxId(values: {
  paymentIntent: PaymentIntent;
  bkashOnline: boolean;
}): boolean {
  if (values.paymentIntent === 'COD') return false;
  return !(values.paymentIntent === 'BKASH' && values.bkashOnline);
}

export type CheckoutInput = z.input<typeof checkoutSchema>;
export type CheckoutValues = z.output<typeof checkoutSchema>;
export type CheckoutField = keyof CheckoutInput;

export const STEP_FIELDS = {
  contact: ['name', 'phone'],
  delivery: ['zoneId', 'address', 'landmark', 'date', 'time', 'notes'],
  payment: ['paymentIntent', 'trxId'],
  review: [],
} as const satisfies Record<string, readonly CheckoutField[]>;

export type CheckoutStep = keyof typeof STEP_FIELDS;
export const CHECKOUT_STEPS = ['contact', 'delivery', 'payment', 'review'] as const;

export function isCheckoutStep(value: string | null): value is CheckoutStep {
  return value !== null && (CHECKOUT_STEPS as readonly string[]).includes(value);
}

export const EMPTY_CHECKOUT: CheckoutInput = {
  name: '',
  phone: '',
  zoneId: '',
  address: '',
  landmark: '',
  date: '',
  time: '',
  notes: '',
  paymentIntent: 'COD',
  trxId: '',
  bkashOnline: false,
};

export const checkoutResolver: Resolver<CheckoutInput, unknown, CheckoutValues> = (values) => {
  const result = checkoutSchema.safeParse(values);
  if (result.success) return { values: result.data, errors: {} };
  const errors: FieldErrors<CheckoutInput> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (typeof field === 'string' && field in values && !(field in errors))
      errors[field as CheckoutField] = { type: issue.code, message: issue.message };
  }
  return { values: {}, errors };
};
