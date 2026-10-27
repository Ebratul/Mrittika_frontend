'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { FormSheet } from '@/components/admin/form-sheet';
import { MoneyInput } from '@/components/admin/money-input';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import type { Locale } from '@/i18n/routing';
import type { AdminCategory, BulkPriceLine, BulkPriceRequest } from '@/lib/admin/api-types';
import { PRODUCT_KINDS } from '@/lib/admin/product-form';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { formatTaka, fromPaisa, toPaisa } from '@/lib/format';

interface BulkPriceSheetProps {
  open: boolean;
  onClose: () => void;
  categories: readonly AdminCategory[];
  /** Products picked in the table; when set the change applies to them only. */
  productIds?: readonly string[];
}

type Scope = 'selected' | 'category' | 'kind';

/** Raise or lower many prices at once: preview every line first, then apply exactly what was previewed. */
export function BulkPriceSheet({
  open,
  onClose,
  categories,
  productIds = [],
}: BulkPriceSheetProps) {
  const t = useTranslations('adminCatalog.bulk');
  const kindLabel = useTranslations('adminCatalog.kind');
  const locale = useLocale() as Locale;
  const [scope, setScope] = useState<Scope>(productIds.length > 0 ? 'selected' : 'category');
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');
  const [kind, setKind] = useState<(typeof PRODUCT_KINDS)[number]>('DALA');
  const [mode, setMode] = useState<'percent' | 'fixed'>('percent');
  const [direction, setDirection] = useState<'up' | 'down'>('up');
  const [percent, setPercent] = useState('');
  const [fixed, setFixed] = useState<number | null>(null);
  const [roundTo, setRoundTo] = useState<'1' | '5' | '10'>('1');
  const [preview, setPreview] = useState<BulkPriceLine[] | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  function request(): BulkPriceRequest | null {
    const magnitude =
      mode === 'percent'
        ? /^\d{1,3}(\.\d{1,2})?$/.test(percent.trim())
          ? percent.trim()
          : null
        : fixed !== null && !Number.isNaN(fixed) && fixed > 0
          ? fromPaisa(fixed)
          : null;
    if (!magnitude) {
      setProblem(t('valueRequired'));
      return null;
    }
    setProblem(null);
    return {
      mode,
      value: `${direction === 'down' ? '-' : ''}${magnitude}`,
      roundTo: Number(roundTo) as 1 | 5 | 10,
      scope:
        scope === 'selected'
          ? { productIds: [...productIds] }
          : scope === 'category'
            ? { categoryId }
            : { kind },
    };
  }

  const previewMutation = useAdminMutation({
    mutationFn: async (body: BulkPriceRequest) =>
      unwrap(await adminApi.POST('/api/v1/admin/products/bulk-price/preview', { body })),
    onSuccess: (lines) => {
      setPreview(lines);
    },
  });
  const apply = useAdminMutation({
    mutationFn: async (body: BulkPriceRequest) =>
      unwrap(await adminApi.POST('/api/v1/admin/products/bulk-price/apply', { body })),
    successMessage: (lines) => t('applied', { count: lines.length }),
    invalidate: [adminKeys.resource('products')],
    onSuccess: () => {
      setPreview(null);
      onClose();
    },
  });

  return (
    <FormSheet
      open={open}
      onClose={onClose}
      title={t('title')}
      description={t('description')}
      submitLabel={preview ? t('apply', { count: preview.length }) : t('preview')}
      busy={previewMutation.isPending || apply.isPending}
      onSubmit={() => {
        const body = request();
        if (!body) return;
        if (preview) apply.mutate(body);
        else previewMutation.mutate(body);
      }}
    >
      <Select
        label={t('scope')}
        value={scope}
        onChange={(event) => {
          setScope(event.target.value as Scope);
          setPreview(null);
        }}
        options={[
          ...(productIds.length > 0
            ? [{ value: 'selected', label: t('scopeSelected', { count: productIds.length }) }]
            : []),
          { value: 'category', label: t('scopeCategory') },
          { value: 'kind', label: t('scopeKind') },
        ]}
      />
      {scope === 'category' ? (
        <Select
          label={t('category')}
          value={categoryId}
          onChange={(event) => {
            setCategoryId(event.target.value);
            setPreview(null);
          }}
          options={categories.map((category) => ({ value: category.id, label: category.nameBn }))}
        />
      ) : null}
      {scope === 'kind' ? (
        <Select
          label={t('kind')}
          value={kind}
          onChange={(event) => {
            setKind(event.target.value as (typeof PRODUCT_KINDS)[number]);
            setPreview(null);
          }}
          options={PRODUCT_KINDS.map((value) => ({ value, label: kindLabel(value) }))}
        />
      ) : null}
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label={t('direction')}
          value={direction}
          onChange={(event) => {
            setDirection(event.target.value as 'up' | 'down');
            setPreview(null);
          }}
          options={[
            { value: 'up', label: t('up') },
            { value: 'down', label: t('down') },
          ]}
        />
        <Select
          label={t('mode')}
          value={mode}
          onChange={(event) => {
            setMode(event.target.value as 'percent' | 'fixed');
            setPreview(null);
          }}
          options={[
            { value: 'percent', label: t('percent') },
            { value: 'fixed', label: t('fixed') },
          ]}
        />
      </div>
      {mode === 'percent' ? (
        <Input
          label={t('percentValue')}
          inputMode="decimal"
          value={percent}
          error={problem ?? undefined}
          onChange={(event) => {
            setPercent(event.target.value);
            setPreview(null);
          }}
        />
      ) : (
        <MoneyInput
          label={t('fixedValue')}
          value={fixed}
          error={problem ?? undefined}
          onChange={(value) => {
            setFixed(value);
            setPreview(null);
          }}
        />
      )}
      <Select
        label={t('roundTo')}
        value={roundTo}
        onChange={(event) => {
          setRoundTo(event.target.value as '1' | '5' | '10');
          setPreview(null);
        }}
        options={[
          { value: '1', label: t('round1') },
          { value: '5', label: t('round5') },
          { value: '10', label: t('round10') },
        ]}
      />
      {preview ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold">{t('previewTitle', { count: preview.length })}</h3>
            <Button
              variant="ghost"
              onClick={() => {
                setPreview(null);
              }}
            >
              {t('change')}
            </Button>
          </div>
          <div className="max-h-80 overflow-y-auto rounded-sm border border-line">
            <table className="w-full text-sm">
              <caption className="sr-only">{t('previewTitle', { count: preview.length })}</caption>
              <thead className="bg-rice-100 text-left">
                <tr>
                  <th scope="col" className="px-3 py-2">
                    {t('product')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-right">
                    {t('old')}
                  </th>
                  <th scope="col" className="px-3 py-2 text-right">
                    {t('new')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {preview.map((line) => (
                  <tr
                    key={`${line.productId}-${line.variantId ?? 'base'}`}
                    className="border-t border-line"
                  >
                    <td className="px-3 py-2">
                      {line.productName}
                      {line.persons !== null ? (
                        <span className="text-ink-muted">
                          {' '}
                          · {t('persons', { count: line.persons })}
                        </span>
                      ) : null}
                    </td>
                    <td className="px-3 py-2 text-right text-ink-muted tabular">
                      {formatTaka(toPaisa(line.oldPrice), locale)}
                    </td>
                    <td className="px-3 py-2 text-right font-semibold tabular">
                      {formatTaka(toPaisa(line.newPrice), locale)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </FormSheet>
  );
}
