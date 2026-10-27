'use client';

import { CopyIcon, PercentIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react/ssr';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { AdminEmptyState } from '@/components/admin/admin-empty-state';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { DataTable, type DataTableColumn } from '@/components/admin/data-table';
import { PageHeader } from '@/components/admin/page-header';
import { StatusPill } from '@/components/admin/status-pill';
import { Badge } from '@/components/ui/badge';
import { Button, buttonClasses } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { Link, useRouter } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import type { AdminProduct, AdminProductPage, StockStatus } from '@/lib/admin/api-types';
import { PRODUCT_KINDS, STOCK_STATUSES } from '@/lib/admin/product-form';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { useAdminCategories } from '@/lib/admin/use-catalog';
import { useDebounced } from '@/lib/admin/use-debounced';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { formatTaka, toPaisa } from '@/lib/format';

import { BulkPriceSheet } from './bulk-price-sheet';
import { STOCK_TONE } from './catalog-labels';
import { ProductThumb } from './product-thumb';

const PAGE_SIZE = 24;
const filterClasses =
  'min-h-11 rounded-sm border border-line-strong bg-surface px-3 text-sm text-ink focus-visible:border-primary';

export const productEditHref = (id: string) => `/admin/catalog/products/${id}`;

function priceOf(product: AdminProduct): string | null {
  return product.kind === 'DALA' ? product.priceFrom : product.basePrice;
}

export function ProductsScreen() {
  const t = useTranslations('adminCatalog');
  const common = useTranslations('adminCommon');
  const locale = useLocale() as Locale;
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [kind, setKind] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [stockStatus, setStockStatus] = useState('');
  const [bulkIds, setBulkIds] = useState<string[] | null>(null);
  const [deleting, setDeleting] = useState<AdminProduct | null>(null);
  const q = useDebounced(search.trim());
  const categories = useAdminCategories();

  const params = useMemo(
    () => ({
      page,
      pageSize: PAGE_SIZE,
      ...(q ? { q } : {}),
      ...(kind ? { kind: kind as AdminProduct['kind'] } : {}),
      ...(categoryId ? { categoryId } : {}),
      ...(stockStatus ? { stockStatus: stockStatus as StockStatus } : {}),
    }),
    [page, q, kind, categoryId, stockStatus],
  );
  const listKey = adminKeys.list('products', params);
  const products = useQuery({
    queryKey: listKey,
    queryFn: async () =>
      unwrap(await adminApi.GET('/api/v1/admin/products', { params: { query: params } })),
    placeholderData: keepPreviousData,
  });

  const setStock = useAdminMutation({
    mutationFn: async ({ id, value }: { id: string; value: StockStatus }) =>
      unwrap(
        await adminApi.PATCH('/api/v1/admin/products/{id}/stock-status', {
          params: { path: { id } },
          body: { stockStatus: value },
        }),
      ),
    successMessage: t('stockSaved'),
    optimistic: {
      queryKey: listKey,
      update: (current, { id, value }) => {
        const pageData = current as AdminProductPage | undefined;
        return pageData
          ? {
              ...pageData,
              data: pageData.data.map((row) =>
                row.id === id ? { ...row, stockStatus: value } : row,
              ),
            }
          : current;
      },
    },
    invalidate: [adminKeys.resource('products')],
  });
  const duplicate = useAdminMutation({
    mutationFn: async (id: string) =>
      unwrap(
        await adminApi.POST('/api/v1/admin/products/{id}/duplicate', { params: { path: { id } } }),
      ),
    successMessage: t('duplicated'),
    invalidate: [adminKeys.resource('products')],
    onSuccess: (copy) => {
      router.push(productEditHref(copy.id));
    },
  });
  const remove = useAdminMutation({
    mutationFn: async (id: string) => {
      const result = await adminApi.DELETE('/api/v1/admin/products/{id}', {
        params: { path: { id } },
      });
      if (!result.response.ok) unwrap(result);
    },
    successMessage: common('deleted'),
    invalidate: [adminKeys.resource('products')],
    onSuccess: () => {
      setDeleting(null);
    },
  });

  const categoryName = useMemo(
    () => new Map((categories.data ?? []).map((category) => [category.id, category.nameBn])),
    [categories.data],
  );

  const columns = useMemo<DataTableColumn<AdminProduct>[]>(
    () => [
      {
        id: 'name',
        header: t('columns.name'),
        cell: (product) => (
          <div className="flex min-w-48 items-center gap-3">
            <ProductThumb image={product.images[0]} />
            <div className="min-w-0">
              <Link
                href={productEditHref(product.id)}
                className="font-semibold text-ink hover:text-primary hover:underline"
              >
                {product.nameBn}
              </Link>
              <p className="flex flex-wrap gap-1 text-xs text-ink-muted">
                {product.nameEn ? <span>{product.nameEn}</span> : null}
                {product.isHot ? <Badge tone="hot">{t('hot')}</Badge> : null}
                {product.isFeatured ? <Badge>{t('featured')}</Badge> : null}
                {product.isActive ? null : <Badge tone="danger">{common('inactive')}</Badge>}
              </p>
            </div>
          </div>
        ),
        csv: (product) => product.nameBn,
      },
      {
        id: 'nameEn',
        header: t('columns.nameEn'),
        cell: () => null,
        csv: (product) => product.nameEn,
        hideOnMobile: true,
      },
      {
        id: 'kind',
        header: t('columns.kind'),
        cell: (product) => t(`kind.${product.kind}`),
        csv: (product) => product.kind,
        hideOnMobile: true,
      },
      {
        id: 'category',
        header: t('columns.category'),
        cell: (product) => categoryName.get(product.categoryId) ?? '',
        csv: (product) => categoryName.get(product.categoryId) ?? '',
        hideOnMobile: true,
      },
      {
        id: 'price',
        header: t('columns.price'),
        align: 'end',
        cell: (product) => {
          const price = priceOf(product);
          if (price === null) return '—';
          const text = formatTaka(toPaisa(price), locale);
          return product.kind === 'DALA' ? t('priceFrom', { price: text }) : text;
        },
        csv: (product) => priceOf(product),
      },
      {
        id: 'variants',
        header: t('columns.variants'),
        cell: () => null,
        csv: (product) =>
          product.variants
            .map((variant) => `${String(variant.persons)}:${variant.price}`)
            .join(' '),
        hideOnMobile: true,
      },
      {
        id: 'stock',
        header: t('columns.stock'),
        cell: (product) => (
          <label className="flex flex-col gap-1">
            <span className="sr-only">{t('stockFor', { name: product.nameBn })}</span>
            <StatusPill tone={STOCK_TONE[product.stockStatus]}>
              {t(`stock.${product.stockStatus}`)}
            </StatusPill>
            <select
              value={product.stockStatus}
              onChange={(event) => {
                setStock.mutate({ id: product.id, value: event.target.value as StockStatus });
              }}
              className="min-h-11 rounded-sm border border-line bg-surface px-2 text-xs"
            >
              {STOCK_STATUSES.map((value) => (
                <option key={value} value={value}>
                  {t(`stock.${value}`)}
                </option>
              ))}
            </select>
          </label>
        ),
        csv: (product) => product.stockStatus,
      },
      {
        id: 'actions',
        header: common('actions'),
        align: 'end',
        cell: (product) => (
          <div className="flex justify-end gap-1">
            <IconButton
              label={t('duplicateNamed', { name: product.nameBn })}
              icon={<CopyIcon aria-hidden weight="duotone" className="size-5" />}
              onClick={() => {
                duplicate.mutate(product.id);
              }}
            />
            <IconButton
              label={t('deleteNamed', { name: product.nameBn })}
              icon={<TrashIcon aria-hidden weight="duotone" className="size-5" />}
              onClick={() => {
                setDeleting(product);
              }}
              className="hover:text-danger"
            />
          </div>
        ),
      },
    ],
    [t, common, locale, categoryName, setStock, duplicate],
  );
  const visibleColumns = useMemo(
    () => columns.filter((column) => column.id !== 'nameEn' && column.id !== 'variants'),
    [columns],
  );

  return (
    <>
      <PageHeader
        title={t('productsTitle')}
        description={t('productsIntro')}
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setBulkIds([]);
              }}
            >
              <PercentIcon aria-hidden weight="duotone" className="size-5" />
              {t('bulk.open')}
            </Button>
            <Link href="/admin/catalog/products/new" className={buttonClasses('primary')}>
              <PlusIcon aria-hidden className="size-5" />
              {t('newProduct')}
            </Link>
          </>
        }
      />
      <DataTable
        caption={t('productsTitle')}
        columns={visibleColumns}
        rows={products.data?.data ?? []}
        getRowId={(product) => product.id}
        isLoading={products.isPending}
        pagination={{
          page,
          pageSize: PAGE_SIZE,
          total: products.data?.meta.total ?? 0,
          onPageChange: setPage,
        }}
        search={{
          value: search,
          label: t('search'),
          onChange: (value) => {
            setSearch(value);
            setPage(1);
          },
        }}
        toolbar={
          <>
            <label className="flex flex-col gap-1 text-sm font-semibold">
              {t('columns.kind')}
              <select
                value={kind}
                onChange={(event) => {
                  setKind(event.target.value);
                  setPage(1);
                }}
                className={filterClasses}
              >
                <option value="">{t('all')}</option>
                {PRODUCT_KINDS.map((value) => (
                  <option key={value} value={value}>
                    {t(`kind.${value}`)}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm font-semibold">
              {t('columns.category')}
              <select
                value={categoryId}
                onChange={(event) => {
                  setCategoryId(event.target.value);
                  setPage(1);
                }}
                className={filterClasses}
              >
                <option value="">{t('all')}</option>
                {(categories.data ?? []).map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.nameBn}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm font-semibold">
              {t('columns.stock')}
              <select
                value={stockStatus}
                onChange={(event) => {
                  setStockStatus(event.target.value);
                  setPage(1);
                }}
                className={filterClasses}
              >
                <option value="">{t('all')}</option>
                {STOCK_STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {t(`stock.${value}`)}
                  </option>
                ))}
              </select>
            </label>
          </>
        }
        csvFilename="products.csv"
        csvColumns={columns}
        bulkActions={(selected, clear) => (
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setBulkIds(selected.map((product) => product.id));
              }}
            >
              {t('bulk.open')}
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                for (const product of selected)
                  setStock.mutate({ id: product.id, value: 'OUT_OF_STOCK' });
                clear();
              }}
            >
              {t('markOutOfStock')}
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                for (const product of selected)
                  setStock.mutate({ id: product.id, value: 'IN_STOCK' });
                clear();
              }}
            >
              {t('markInStock')}
            </Button>
          </>
        )}
        empty={<AdminEmptyState title={t('noProducts')} body={t('noProductsBody')} />}
      />
      {bulkIds ? (
        <BulkPriceSheet
          open
          onClose={() => {
            setBulkIds(null);
          }}
          categories={categories.data ?? []}
          productIds={bulkIds}
        />
      ) : null}
      <ConfirmDialog
        open={deleting !== null}
        title={t('deleteTitle')}
        body={t('deleteBody', { name: deleting?.nameBn ?? '' })}
        confirmLabel={common('delete')}
        tone="danger"
        busy={remove.isPending}
        onConfirm={() => {
          if (deleting) remove.mutate(deleting.id);
        }}
        onClose={() => {
          setDeleting(null);
        }}
      />
    </>
  );
}
