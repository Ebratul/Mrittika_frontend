'use client';

import { CopyIcon, TrashIcon } from '@phosphor-icons/react/ssr';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { Button } from '@/components/ui/button';
import { useRouter } from '@/i18n/navigation';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { useAdminCategories } from '@/lib/admin/use-catalog';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';

import { ProductForm } from './product-form';
import { ProductImages } from './product-images';
import { productEditHref } from './products-screen';

const LIST = '/admin/catalog/products';

export function NewProductScreen() {
  const t = useTranslations('adminCatalog');
  const categories = useAdminCategories();
  return (
    <>
      <PageHeader title={t('newProduct')} description={t('newProductIntro')} />
      <QueryState query={categories}>
        {(list) => <ProductForm product={null} categories={list} />}
      </QueryState>
    </>
  );
}

export function EditProductScreen({ id }: { id: string }) {
  const t = useTranslations('adminCatalog');
  const common = useTranslations('adminCommon');
  const router = useRouter();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const categories = useAdminCategories();
  const product = useQuery({
    queryKey: adminKeys.detail('products', id),
    queryFn: async () =>
      unwrap(await adminApi.GET('/api/v1/admin/products/{id}', { params: { path: { id } } })),
  });
  const duplicate = useAdminMutation({
    mutationFn: async () =>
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
    mutationFn: async () => {
      const result = await adminApi.DELETE('/api/v1/admin/products/{id}', {
        params: { path: { id } },
      });
      if (!result.response.ok) unwrap(result);
    },
    successMessage: common('deleted'),
    invalidate: [adminKeys.resource('products')],
    onSuccess: () => {
      router.replace(LIST);
    },
  });

  return (
    <>
      <PageHeader
        title={product.data?.nameBn ?? t('editProduct')}
        description={product.data ? t('slugLine', { slug: product.data.slug }) : undefined}
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                duplicate.mutate();
              }}
              disabled={duplicate.isPending}
            >
              <CopyIcon aria-hidden weight="duotone" className="size-5" />
              {t('duplicate')}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setConfirmDelete(true);
              }}
            >
              <TrashIcon aria-hidden weight="duotone" className="size-5" />
              {common('delete')}
            </Button>
          </>
        }
      />
      <QueryState query={product}>
        {(loaded) => (
          <div className="flex flex-col gap-6">
            <QueryState query={categories}>
              {(list) => <ProductForm key={loaded.updatedAt} product={loaded} categories={list} />}
            </QueryState>
            <ProductImages product={loaded} />
          </div>
        )}
      </QueryState>
      <ConfirmDialog
        open={confirmDelete}
        title={t('deleteTitle')}
        body={t('deleteBody', { name: product.data?.nameBn ?? '' })}
        confirmLabel={common('delete')}
        tone="danger"
        busy={remove.isPending}
        onConfirm={() => {
          remove.mutate();
        }}
        onClose={() => {
          setConfirmDelete(false);
        }}
      />
    </>
  );
}
