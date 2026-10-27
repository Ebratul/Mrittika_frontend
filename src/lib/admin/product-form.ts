import { z } from 'zod';

import { fromPaisa, toPaisa } from '@/lib/format';

import type { AdminProduct, ProductCreate } from './api-types';

/** The sizes a dala is sold in (docs/business-rules.md §1.1). */
export const DALA_PERSONS = [2, 3, 4, 6, 8, 10] as const;
export type DalaPersons = (typeof DALA_PERSONS)[number];

export const PRODUCT_KINDS = ['DALA', 'ITEM', 'COMBO'] as const;
export const STOCK_STATUSES = ['IN_STOCK', 'OUT_OF_STOCK', 'PREORDER'] as const;

/** Paisa, null when empty, NaN while the text is not an amount (MoneyInput). */
const amount = z.number().or(z.nan()).nullable();

const variantRow = z.object({
  persons: z.number(),
  enabled: z.boolean(),
  price: amount,
});

const componentRow = z.object({
  nameBn: z.string().trim().min(1, 'required').max(120, 'tooLong'),
  nameEn: z.string().trim().max(120, 'tooLong'),
  quantityText: z.string().trim().max(40, 'tooLong'),
});

function checkAmount(
  value: number | null,
  path: (string | number)[],
  ctx: z.RefinementCtx,
  required: boolean,
) {
  if (value !== null && Number.isNaN(value))
    ctx.addIssue({ code: 'custom', path, message: 'invalidAmount' });
  else if (required && (value === null || value <= 0))
    ctx.addIssue({ code: 'custom', path, message: 'pricePositive' });
}

/** Messages are adminCommon.form keys. */
export const productFormSchema = z
  .object({
    nameBn: z.string().trim().min(1, 'required').max(120, 'tooLong'),
    nameEn: z.string().trim().max(120, 'tooLong'),
    categoryId: z.string().min(1, 'required'),
    kind: z.enum(PRODUCT_KINDS),
    descriptionBn: z.string().max(4000, 'tooLong'),
    descriptionEn: z.string().max(4000, 'tooLong'),
    stockStatus: z.enum(STOCK_STATUSES),
    isHot: z.boolean(),
    isFeatured: z.boolean(),
    isActive: z.boolean(),
    minLeadHours: z.string().regex(/^\d{0,3}$/, 'invalidNumber'),
    basePrice: amount,
    compareAtPrice: amount,
    variants: z.array(variantRow),
    components: z.array(componentRow),
  })
  .superRefine((values, ctx) => {
    checkAmount(values.compareAtPrice, ['compareAtPrice'], ctx, false);
    if (values.kind === 'DALA') {
      if (!values.variants.some((variant) => variant.enabled))
        ctx.addIssue({ code: 'custom', path: ['variants'], message: 'variantsRequired' });
      values.variants.forEach((variant, index) => {
        if (variant.enabled) checkAmount(variant.price, ['variants', index, 'price'], ctx, true);
      });
    } else {
      checkAmount(values.basePrice, ['basePrice'], ctx, true);
    }
  });

export type ProductFormValues = z.infer<typeof productFormSchema>;

function paisaOrNull(value: string | null): number | null {
  return value === null ? null : toPaisa(value);
}

/** Form values for a new product (a dala in the first category by default) or an existing one. */
export function productFormDefaults(
  product: AdminProduct | null,
  categoryId = '',
): ProductFormValues {
  const variants = new Map(product?.variants.map((variant) => [variant.persons, variant]));
  return {
    nameBn: product?.nameBn ?? '',
    nameEn: product?.nameEn ?? '',
    categoryId: product?.categoryId ?? categoryId,
    kind: product?.kind ?? 'DALA',
    descriptionBn: product?.descriptionBn ?? '',
    descriptionEn: product?.descriptionEn ?? '',
    stockStatus: product?.stockStatus ?? 'IN_STOCK',
    isHot: product?.isHot ?? false,
    isFeatured: product?.isFeatured ?? false,
    isActive: product?.isActive ?? true,
    minLeadHours: product?.minLeadHours === null || !product ? '' : String(product.minLeadHours),
    basePrice: paisaOrNull(product?.basePrice ?? null),
    compareAtPrice: paisaOrNull(product?.compareAtPrice ?? null),
    variants: DALA_PERSONS.map((persons) => {
      const existing = variants.get(persons);
      return {
        persons,
        enabled: existing ? existing.isActive : false,
        price: existing ? toPaisa(existing.price) : null,
      };
    }),
    components: (product?.components ?? []).map((component) => ({
      nameBn: component.nameBn,
      nameEn: component.nameEn ?? '',
      quantityText: component.quantityText ?? '',
    })),
  };
}

const blankToNull = (text: string) => (text.trim() === '' ? null : text.trim());
const money = (paisa: number | null) => (paisa === null ? null : fromPaisa(paisa));

/**
 * The API body for validated form values. A dala sends its variants (keeping each size's existing label and SKU,
 * since the API replaces the list) and no base price; items and combos the reverse.
 */
export function toProductWrite(
  values: ProductFormValues,
  existing: AdminProduct | null,
): ProductCreate {
  const previous = new Map(existing?.variants.map((variant) => [variant.persons, variant]));
  const dala = values.kind === 'DALA';
  return {
    nameBn: values.nameBn.trim(),
    nameEn: blankToNull(values.nameEn),
    categoryId: values.categoryId,
    kind: values.kind,
    descriptionBn: blankToNull(values.descriptionBn),
    descriptionEn: blankToNull(values.descriptionEn),
    stockStatus: values.stockStatus,
    isHot: values.isHot,
    isFeatured: values.isFeatured,
    isActive: values.isActive,
    minLeadHours: values.minLeadHours === '' ? null : Number(values.minLeadHours),
    basePrice: dala ? null : money(values.basePrice),
    compareAtPrice: money(values.compareAtPrice),
    variants: dala
      ? values.variants.flatMap((variant) => {
          if (!variant.enabled || variant.price === null) return [];
          const before = previous.get(variant.persons);
          return [
            {
              persons: variant.persons as DalaPersons,
              price: fromPaisa(variant.price),
              ...(before
                ? { labelBn: before.labelBn, labelEn: before.labelEn, sku: before.sku }
                : {}),
            },
          ];
        })
      : [],
    components: dala
      ? values.components.map((component) => ({
          nameBn: component.nameBn.trim(),
          nameEn: blankToNull(component.nameEn),
          quantityText: blankToNull(component.quantityText),
        }))
      : [],
  };
}
