'use client';

import { TrashIcon } from '@phosphor-icons/react/ssr';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { AdminEmptyState } from '@/components/admin/admin-empty-state';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { ImageUploader } from '@/components/admin/image-uploader';
import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { SortableList } from '@/components/admin/sortable-list';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { useRouter } from '@/i18n/navigation';
import type { AdminAlbumDetail } from '@/lib/admin/api-types';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { adminApi, uploadWithProgress } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';

type AlbumImage = AdminAlbumDetail['images'][number];

/** One album's photos: upload, drag to reorder, delete; and the album itself can be removed. */
export function AlbumScreen({ id }: { id: string }) {
  const t = useTranslations('adminContent.gallery');
  const common = useTranslations('adminCommon');
  const client = useQueryClient();
  const router = useRouter();
  const detailKey = adminKeys.detail('gallery', id);
  const [deleting, setDeleting] = useState<AlbumImage | null>(null);
  const [deletingAlbum, setDeletingAlbum] = useState(false);
  const album = useQuery({
    queryKey: detailKey,
    queryFn: async () =>
      unwrap(await adminApi.GET('/api/v1/admin/gallery/albums/{id}', { params: { path: { id } } })),
  });
  const nameOf = (image: AlbumImage) =>
    image.captionBn ?? t('photoNumber', { index: (album.data?.images.indexOf(image) ?? 0) + 1 });

  const reorder = useAdminMutation({
    mutationFn: async (ids: string[]) => {
      const result = await adminApi.PATCH('/api/v1/admin/gallery/albums/{id}/images/reorder', {
        params: { path: { id } },
        body: { ids },
      });
      if (!result.response.ok) unwrap(result);
    },
    successMessage: common('orderSaved'),
    optimistic: {
      queryKey: detailKey,
      update: (current, ids) => {
        const value = current as AdminAlbumDetail | undefined;
        return value
          ? {
              ...value,
              images: ids.flatMap((imageId) =>
                value.images.filter((image) => image.id === imageId),
              ),
            }
          : current;
      },
    },
  });
  const removeImage = useAdminMutation({
    mutationFn: async (imageId: string) => {
      const result = await adminApi.DELETE('/api/v1/admin/gallery/images/{id}', {
        params: { path: { id: imageId } },
      });
      if (!result.response.ok) unwrap(result);
    },
    successMessage: common('deleted'),
    invalidate: [adminKeys.resource('gallery')],
    onSuccess: () => {
      setDeleting(null);
    },
  });
  const removeAlbum = useAdminMutation({
    mutationFn: async () => {
      const result = await adminApi.DELETE('/api/v1/admin/gallery/albums/{id}', {
        params: { path: { id } },
      });
      if (!result.response.ok) unwrap(result);
    },
    successMessage: common('deleted'),
    invalidate: [adminKeys.resource('gallery')],
    onSuccess: () => {
      router.replace('/admin/content/gallery');
    },
  });

  return (
    <>
      <PageHeader
        title={album.data?.titleBn ?? t('album')}
        actions={
          <Button
            variant="danger"
            onClick={() => {
              setDeletingAlbum(true);
            }}
          >
            <TrashIcon aria-hidden weight="duotone" className="size-5" />
            {t('deleteAlbum')}
          </Button>
        }
      />
      <QueryState query={album}>
        {(loaded) => (
          <div className="flex flex-col gap-6">
            <ImageUploader
              label={t('choosePhotos')}
              upload={(file, onProgress) =>
                uploadWithProgress({
                  path: `/api/v1/admin/gallery/albums/${encodeURIComponent(id)}/images`,
                  file,
                  onProgress,
                })
              }
              onUploaded={() =>
                void client.invalidateQueries({ queryKey: adminKeys.resource('gallery') })
              }
            />
            {loaded.images.length === 0 ? (
              <AdminEmptyState title={t('noPhotos')} />
            ) : (
              <SortableList
                label={t('photos')}
                items={loaded.images}
                getId={(image) => image.id}
                getName={nameOf}
                onReorder={(ids) => {
                  reorder.mutate(ids);
                }}
                renderItem={(image) => (
                  <div className="flex items-center gap-3">
                    <Image
                      src={image.url}
                      alt={image.captionBn ?? ''}
                      width={80}
                      height={80}
                      className="size-20 rounded-sm object-cover"
                    />
                    <span className="flex-1 text-sm">{nameOf(image)}</span>
                    <IconButton
                      label={t('deletePhotoNamed', { name: nameOf(image) })}
                      icon={<TrashIcon aria-hidden weight="duotone" className="size-5" />}
                      onClick={() => {
                        setDeleting(image);
                      }}
                      className="hover:text-danger"
                    />
                  </div>
                )}
              />
            )}
          </div>
        )}
      </QueryState>
      <ConfirmDialog
        open={deleting !== null}
        title={t('deletePhotoTitle')}
        body={t('deletePhotoBody')}
        confirmLabel={common('delete')}
        tone="danger"
        busy={removeImage.isPending}
        onConfirm={() => {
          if (deleting) removeImage.mutate(deleting.id);
        }}
        onClose={() => {
          setDeleting(null);
        }}
      />
      <ConfirmDialog
        open={deletingAlbum}
        title={t('deleteAlbumTitle')}
        body={t('deleteAlbumBody', { name: album.data?.titleBn ?? '' })}
        confirmLabel={common('delete')}
        tone="danger"
        busy={removeAlbum.isPending}
        onConfirm={() => {
          removeAlbum.mutate();
        }}
        onClose={() => {
          setDeletingAlbum(false);
        }}
      />
    </>
  );
}
