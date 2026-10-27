'use client';

import { useTranslations } from 'next-intl';
import { Controller, type FieldPath, useForm } from 'react-hook-form';

import { MoneyInput } from '@/components/admin/money-input';
import { NameListEditor } from '@/components/admin/name-list-editor';
import { ToggleField } from '@/components/admin/toggle-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useRouter } from '@/i18n/navigation';
import { fieldErrors } from '@/lib/admin/api-errors';
import type { AdminCategory, AdminProduct } from '@/lib/admin/api-types';
import {
  PRODUCT_KINDS,
  productFormDefaults,
  productFormSchema,
  type ProductFormValues,
  STOCK_STATUSES,
  toProductWrite,
} from '@/lib/admin/product-form';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { useFormMessage } from '@/lib/admin/use-form-message';
import { zodResolver } from '@/lib/admin/zod-resolver';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';

import { productEditHref } from './products-screen';

interface ProductFormProps {
  product: AdminProduct | null;
  categories: readonly AdminCategory[];
}

const sectionClasses = 'flex flex-col gap-4 rounded-md border border-line bg-surface p-4 sm:p-5';

/** Create or edit one product. A dala gets the six size rows and its contents; an item or combo one price. */
export function ProductForm({ product, categories }: ProductFormProps) {
  const t = useTranslations('adminCatalog');
  const common = useTranslations('adminCommon');
  const message = useFormMessage();
  const router = useRouter();
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: productFormDefaults(product, categories[0]?.id),
  });
  const { register, control, handleSubmit, watch, formState, setError, reset } = form;
  const kind = watch('kind');
  const errors = formState.errors;

  const save = useAdminMutation({
    mutationFn: async (values: ProductFormValues) => {
      const body = toProductWrite(values, product);
      return product
        ? unwrap(
            await adminApi.PATCH('/api/v1/admin/products/{id}', {
              params: { path: { id: product.id } },
              body,
            }),
          )
        : unwrap(await adminApi.POST('/api/v1/admin/products', { body }));
    },
    successMessage: product ? t('productSaved') : t('productCreated'),
    invalidate: [adminKeys.resource('products')],
    onSuccess: (saved) => {
      if (product) reset(productFormDefaults(saved));
      else router.replace(productEditHref(saved.id));
    },
    onError: (error) => {
      for (const field of fieldErrors(error))
        setError(field.path as FieldPath<ProductFormValues>, { message: field.message });
    },
  });

  return (
    <form
      noValidate
      onSubmit={(event) =>
        void handleSubmit((values) => {
          save.mutate(values);
        })(event)
      }
      className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"
    >
      <div className="flex flex-col gap-6">
        <section className={sectionClasses} aria-labelledby="product-names">
          <h2 id="product-names" className="text-lg font-semibold">
            {t('form.names')}
          </h2>
          <Input
            label={common('nameBn')}
            required
            {...register('nameBn')}
            error={message(errors.nameBn?.message)}
          />
          <Input
            label={common('nameEn')}
            hint={t('form.nameEnHint')}
            {...register('nameEn')}
            error={message(errors.nameEn?.message)}
          />
          <Textarea
            label={common('descriptionBn')}
            rows={4}
            {...register('descriptionBn')}
            error={message(errors.descriptionBn?.message)}
          />
          <Textarea
            label={common('descriptionEn')}
            rows={4}
            {...register('descriptionEn')}
            error={message(errors.descriptionEn?.message)}
          />
        </section>

        {kind === 'DALA' ? (
          <section className={sectionClasses} aria-labelledby="product-sizes">
            <div>
              <h2 id="product-sizes" className="text-lg font-semibold">
                {t('form.sizes')}
              </h2>
              <p className="text-sm text-ink-muted">{t('form.sizesHint')}</p>
            </div>
            {errors.variants?.message ? (
              <p role="alert" className="text-sm font-medium text-danger">
                {message(errors.variants.message)}
              </p>
            ) : null}
            <div className="flex flex-col divide-y divide-line">
              {productFormDefaults(null).variants.map((row, index) => (
                <div
                  key={row.persons}
                  className="grid items-end gap-3 py-3 sm:grid-cols-[12rem_1fr]"
                >
                  <Controller
                    control={control}
                    name={`variants.${String(index)}.enabled` as `variants.${number}.enabled`}
                    render={({ field }) => (
                      <ToggleField
                        label={t('form.sizeLabel', { count: row.persons })}
                        checked={field.value}
                        onChange={field.onChange}
                      />
                    )}
                  />
                  <Controller
                    control={control}
                    name={`variants.${String(index)}.price` as `variants.${number}.price`}
                    render={({ field }) => (
                      <MoneyInput
                        label={t('form.sizePrice', { count: row.persons })}
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        disabled={
                          !watch(
                            `variants.${String(index)}.enabled` as `variants.${number}.enabled`,
                          )
                        }
                        error={message(errors.variants?.[index]?.price?.message)}
                      />
                    )}
                  />
                </div>
              ))}
            </div>
          </section>
        ) : (
          <section className={sectionClasses} aria-labelledby="product-price">
            <h2 id="product-price" className="text-lg font-semibold">
              {t('form.price')}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Controller
                control={control}
                name="basePrice"
                render={({ field }) => (
                  <MoneyInput
                    label={t('form.basePrice')}
                    required
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    error={message(errors.basePrice?.message)}
                  />
                )}
              />
              <Controller
                control={control}
                name="compareAtPrice"
                render={({ field }) => (
                  <MoneyInput
                    label={t('form.compareAtPrice')}
                    hint={t('form.compareAtHint')}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    error={message(errors.compareAtPrice?.message)}
                  />
                )}
              />
            </div>
          </section>
        )}

        {kind === 'DALA' ? (
          <section className={sectionClasses} aria-label={t('form.contents')}>
            <Controller
              control={control}
              name="components"
              render={({ field }) => (
                <NameListEditor
                  legend={t('form.contents')}
                  rows={field.value}
                  withQuantity
                  addLabel={t('form.addContent')}
                  errors={Object.fromEntries(
                    field.value.map((_, index) => [
                      index,
                      message(errors.components?.[index]?.nameBn?.message),
                    ]),
                  )}
                  onChange={(rows) => {
                    field.onChange(
                      rows.map((row) => ({
                        nameBn: row.nameBn,
                        nameEn: row.nameEn,
                        quantityText: row.quantityText ?? '',
                      })),
                    );
                  }}
                />
              )}
            />
          </section>
        ) : null}
      </div>

      <div className="flex flex-col gap-6">
        <section className={sectionClasses} aria-labelledby="product-place">
          <h2 id="product-place" className="text-lg font-semibold">
            {t('form.placement')}
          </h2>
          <Select
            label={t('columns.kind')}
            {...register('kind')}
            options={PRODUCT_KINDS.map((value) => ({ value, label: t(`kind.${value}`) }))}
          />
          <Select
            label={t('columns.category')}
            {...register('categoryId')}
            placeholder={t('form.pickCategory')}
            error={message(errors.categoryId?.message)}
            options={categories.map((category) => ({ value: category.id, label: category.nameBn }))}
          />
          <Select
            label={t('columns.stock')}
            {...register('stockStatus')}
            options={STOCK_STATUSES.map((value) => ({ value, label: t(`stock.${value}`) }))}
          />
          <Input
            label={t('form.minLeadHours')}
            hint={t('form.minLeadHoursHint')}
            inputMode="numeric"
            {...register('minLeadHours')}
            error={message(errors.minLeadHours?.message)}
          />
          {(['isActive', 'isHot', 'isFeatured'] as const).map((name) => (
            <Controller
              key={name}
              control={control}
              name={name}
              render={({ field }) => (
                <ToggleField
                  label={t(`form.${name}`)}
                  hint={t(`form.${name}Hint`)}
                  checked={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          ))}
        </section>
        <div className="sticky bottom-4 flex flex-wrap justify-end gap-2 rounded-md border border-line bg-surface p-3 shadow-overlay">
          {formState.isDirty ? (
            <span className="mr-auto self-center text-sm text-ink-muted">{t('form.unsaved')}</span>
          ) : null}
          <Button type="submit" disabled={save.isPending}>
            {save.isPending ? common('saving') : product ? common('save') : t('form.create')}
          </Button>
        </div>
      </div>
    </form>
  );
}
