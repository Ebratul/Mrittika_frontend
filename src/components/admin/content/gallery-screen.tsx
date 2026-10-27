'use client';

import { ImagesIcon, PencilSimpleIcon, PlusIcon } from '@phosphor-icons/react/ssr';
import { useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { AdminEmptyState } from '@/components/admin/admin-empty-state';
import { FormSheet } from '@/components/admin/form-sheet';
import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { SortableList } from '@/components/admin/sortable-list';
import { StatusPill } from '@/components/admin/status-pill';
import { ToggleField } from '@/components/admin/toggle-field';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Link } from '@/i18n/navigation';
import type { AdminAlbum, AlbumWrite } from '@/lib/admin/api-types';
import { blankToNull, isClean, optionalText, requiredText } from '@/lib/admin/form-checks';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { useFormMessage } from '@/lib/admin/use-form-message';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';

export const albumHref = (id: string) => `/admin/content/gallery/${id}`;

export function AlbumSheet({ album, onClose }: { album: AdminAlbum | null; onClose: () => void }) {
  const t = useTranslations('adminContent.gallery');
  const common = useTranslations('adminCommon');
  const message = useFormMessage();
  const [draft, setDraft] = useState({
    titleBn: album?.titleBn ?? '',
    titleEn: album?.titleEn ?? '',
    descriptionBn: album?.descriptionBn ?? '',
    descriptionEn: album?.descriptionEn ?? '',
    isActive: album?.isActive ?? true,
  });
  const [shown, setShown] = useState(false);
  const errors = {
    titleBn: requiredText(draft.titleBn, 120),
    titleEn: optionalText(draft.titleEn, 120),
    descriptionBn: optionalText(draft.descriptionBn, 1000),
    descriptionEn: optionalText(draft.descriptionEn, 1000),
  };
  const show = (error: string | undefined) => (shown ? message(error) : undefined);
  const save = useAdminMutation({
    mutationFn: async (body: AlbumWrite) =>
      album
        ? unwrap(
            await adminApi.PATCH('/api/v1/admin/gallery/albums/{id}', {
              params: { path: { id: album.id } },
              body,
            }),
          )
        : unwrap(await adminApi.POST('/api/v1/admin/gallery/albums', { body })),
    successMessage: common('saved'),
    invalidate: [adminKeys.resource('gallery')],
    onSuccess: onClose,
  });
  return (
    <FormSheet
      open
      onClose={onClose}
      title={album ? t('edit') : t('new')}
      submitLabel={common('save')}
      busy={save.isPending}
      onSubmit={() => {
        setShown(true);
        if (!isClean(errors)) return;
        save.mutate({
          titleBn: draft.titleBn.trim(),
          titleEn: blankToNull(draft.titleEn),
          descriptionBn: blankToNull(draft.descriptionBn),
          descriptionEn: blankToNull(draft.descriptionEn),
          isActive: draft.isActive,
        });
      }}
    >
      <Input
        label={common('titleBn')}
        required
        value={draft.titleBn}
        error={show(errors.titleBn)}
        onChange={(event) => {
          setDraft({ ...draft, titleBn: event.target.value });
        }}
      />
      <Input
        label={common('titleEn')}
        value={draft.titleEn}
        error={show(errors.titleEn)}
        onChange={(event) => {
          setDraft({ ...draft, titleEn: event.target.value });
        }}
      />
      <Textarea
        label={common('descriptionBn')}
        value={draft.descriptionBn}
        error={show(errors.descriptionBn)}
        onChange={(event) => {
          setDraft({ ...draft, descriptionBn: event.target.value });
        }}
      />
      <Textarea
        label={common('descriptionEn')}
        value={draft.descriptionEn}
        error={show(errors.descriptionEn)}
        onChange={(event) => {
          setDraft({ ...draft, descriptionEn: event.target.value });
        }}
      />
      <ToggleField
        label={common('visibleOnSite')}
        checked={draft.isActive}
        onChange={(isActive) => {
          setDraft({ ...draft, isActive });
        }}
      />
    </FormSheet>
  );
}

export function GalleryScreen() {
  const t = useTranslations('adminContent.gallery');
  const common = useTranslations('adminCommon');
  const listKey = adminKeys.list('gallery');
  const [editing, setEditing] = useState<AdminAlbum | 'new' | null>(null);
  const albums = useQuery({
    queryKey: listKey,
    queryFn: async () => unwrap(await adminApi.GET('/api/v1/admin/gallery/albums')),
  });
  const reorder = useAdminMutation({
    mutationFn: async (ids: string[]) => {
      const result = await adminApi.PATCH('/api/v1/admin/gallery/albums/reorder', {
        body: { ids },
      });
      if (!result.response.ok) unwrap(result);
    },
    successMessage: common('orderSaved'),
    optimistic: {
      queryKey: listKey,
      update: (current, ids) => {
        const list = current as AdminAlbum[] | undefined;
        return list ? ids.flatMap((id) => list.filter((album) => album.id === id)) : current;
      },
    },
  });

  return (
    <>
      <PageHeader
        title={t('title')}
        description={t('intro')}
        actions={
          <Button
            onClick={() => {
              setEditing('new');
            }}
          >
            <PlusIcon aria-hidden className="size-5" />
            {t('new')}
          </Button>
        }
      />
      <QueryState query={albums}>
        {(list) =>
          list.length === 0 ? (
            <AdminEmptyState title={t('empty')} />
          ) : (
            <SortableList
              label={t('title')}
              items={[...list].sort((a, b) => a.sortOrder - b.sortOrder)}
              getId={(album) => album.id}
              getName={(album) => album.titleBn}
              onReorder={(ids) => {
                reorder.mutate(ids);
              }}
              renderItem={(album) => (
                <div className="flex flex-wrap items-center gap-3">
                  {album.coverImageUrl ? (
                    <Image
                      src={album.coverImageUrl}
                      alt=""
                      width={64}
                      height={64}
                      className="size-16 rounded-sm object-cover"
                    />
                  ) : (
                    <span
                      aria-hidden
                      className="flex size-16 items-center justify-center rounded-sm bg-rice-100 text-rice-700"
                    >
                      <ImagesIcon weight="duotone" className="size-6" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <Link
                      href={albumHref(album.id)}
                      className="font-semibold hover:text-primary hover:underline"
                    >
                      {album.titleBn}
                    </Link>
                    <p className="text-sm text-ink-muted">
                      {t('photoCount', { count: album.imageCount })}
                    </p>
                  </div>
                  <StatusPill tone={album.isActive ? 'success' : 'neutral'}>
                    {album.isActive ? common('active') : common('inactive')}
                  </StatusPill>
                  <IconButton
                    label={t('editNamed', { name: album.titleBn })}
                    icon={<PencilSimpleIcon aria-hidden weight="duotone" className="size-5" />}
                    onClick={() => {
                      setEditing(album);
                    }}
                  />
                </div>
              )}
            />
          )
        }
      </QueryState>
      {editing ? (
        <AlbumSheet
          album={editing === 'new' ? null : editing}
          onClose={() => {
            setEditing(null);
          }}
        />
      ) : null}
    </>
  );
}
