'use client';

import { TrashIcon } from '@phosphor-icons/react/ssr';
import { useQueryClient } from '@tanstack/react-query';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { ImageUploader } from '@/components/admin/image-uploader';
import { SortableList } from '@/components/admin/sortable-list';
import { IconButton } from '@/components/ui/icon-button';
import type { AdminProduct, AdminProductImage } from '@/lib/admin/api-types';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { adminApi, uploadWithProgress } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';

/** Photos of one product: upload with progress, drag to reorder (the first is the card photo), delete. */
export function ProductImages({ product }: { product: AdminProduct }) {
  const t = useTranslations('adminCatalog.images');
  const common = useTranslations('adminCommon');
  const client = useQueryClient();
  const detailKey = adminKeys.detail('products', product.id);
  const [deleting, setDeleting] = useState<AdminProductImage | null>(null);
  const name = (image: AdminProductImage) =>
    t('photoNumber', { index: product.images.indexOf(image) + 1 });

  const reorder = useAdminMutation({
    mutationFn: async (ids: string[]) => {
      const result = await adminApi.PATCH('/api/v1/admin/products/{id}/images/reorder', {
        params: { path: { id: product.id } },
        body: { ids },
      });
      if (!result.response.ok) unwrap(result);
    },
    successMessage: common('orderSaved'),
    optimistic: {
      queryKey: detailKey,
      update: (current, ids) => {
        const value = current as AdminProduct | undefined;
        if (!value) return current;
        const byId = new Map(value.images.map((image) => [image.id, image]));
        return {
          ...value,
          images: ids.flatMap((id) => {
            const image = byId.get(id);
            return image ? [image] : [];
          }),
        };
      },
    },
    invalidate: [adminKeys.resource('products')],
  });
  const remove = useAdminMutation({
    mutationFn: async (imageId: string) => {
      const result = await adminApi.DELETE('/api/v1/admin/products/{id}/images/{imageId}', {
        params: { path: { id: product.id, imageId } },
      });
      if (!result.response.ok) unwrap(result);
    },
    successMessage: t('deleted'),
    invalidate: [adminKeys.resource('products')],
    onSuccess: () => {
      setDeleting(null);
    },
  });

  return (
    <section
      className="flex flex-col gap-4 rounded-md border border-line bg-surface p-4 sm:p-5"
      aria-labelledby="product-photos"
    >
      <div>
        <h2 id="product-photos" className="text-lg font-semibold">
          {t('title')}
        </h2>
        <p className="text-sm text-ink-muted">{t('hint')}</p>
      </div>
      {product.images.length > 0 ? (
        <SortableList
          label={t('title')}
          items={product.images}
          getId={(image) => image.id}
          getName={name}
          onReorder={(ids) => {
            reorder.mutate(ids);
          }}
          renderItem={(image) => (
            <div className="flex items-center gap-3">
              <Image
                src={image.url}
                alt={image.alt ?? ''}
                width={64}
                height={64}
                className="size-16 rounded-sm object-cover"
              />
              <span className="flex-1 text-sm">
                {name(image)}
                {product.images[0]?.id === image.id ? (
                  <span className="block text-xs font-semibold text-leaf-700">{t('cover')}</span>
                ) : null}
              </span>
              <IconButton
                label={t('deleteNamed', { name: name(image) })}
                icon={<TrashIcon aria-hidden weight="duotone" className="size-5" />}
                onClick={() => {
                  setDeleting(image);
                }}
                className="hover:text-danger"
              />
            </div>
          )}
        />
      ) : null}
      <ImageUploader
        label={t('choose')}
        upload={(file, onProgress) =>
          uploadWithProgress({
            path: `/api/v1/admin/products/${encodeURIComponent(product.id)}/images`,
            file,
            fields: { alt: product.nameBn },
            onProgress,
          })
        }
        onUploaded={() =>
          void client.invalidateQueries({ queryKey: adminKeys.resource('products') })
        }
      />
      <ConfirmDialog
        open={deleting !== null}
        title={t('deleteTitle')}
        body={t('deleteBody')}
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
    </section>
  );
}
