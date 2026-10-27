'use client';

import { ImageSquareIcon, PencilSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react/ssr';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { AdminEmptyState } from '@/components/admin/admin-empty-state';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { FormSheet } from '@/components/admin/form-sheet';
import { ImageUploader } from '@/components/admin/image-uploader';
import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { SortableList } from '@/components/admin/sortable-list';
import { StatusPill } from '@/components/admin/status-pill';
import { ToggleField } from '@/components/admin/toggle-field';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { Input } from '@/components/ui/input';
import type { AdminHeroSlide, HeroSlideWrite } from '@/lib/admin/api-types';
import { blankToNull, isClean, optionalText, requiredText } from '@/lib/admin/form-checks';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { useFormMessage } from '@/lib/admin/use-form-message';
import { adminApi, uploadWithProgress } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';

const FIELDS = [
  'titleBn',
  'titleEn',
  'subtitleBn',
  'subtitleEn',
  'ctaLabelBn',
  'ctaLabelEn',
  'ctaHref',
] as const;
type Field = (typeof FIELDS)[number];
const LIMITS: Record<Field, number> = {
  titleBn: 160,
  titleEn: 160,
  subtitleBn: 300,
  subtitleEn: 300,
  ctaLabelBn: 40,
  ctaLabelEn: 40,
  ctaHref: 300,
};

function SlideSheet({ slide, onClose }: { slide: AdminHeroSlide | null; onClose: () => void }) {
  const t = useTranslations('adminContent.hero');
  const common = useTranslations('adminCommon');
  const message = useFormMessage();
  const client = useQueryClient();
  const [draft, setDraft] = useState<Record<Field, string>>(
    () =>
      Object.fromEntries(FIELDS.map((field) => [field, slide?.[field] ?? ''])) as Record<
        Field,
        string
      >,
  );
  const [isActive, setIsActive] = useState(slide?.isActive ?? true);
  const [shown, setShown] = useState(false);
  const errors = Object.fromEntries(
    FIELDS.map((field) => [
      field,
      field === 'titleBn'
        ? requiredText(draft[field], LIMITS[field])
        : optionalText(draft[field], LIMITS[field]),
    ]),
  ) as Record<Field, string | undefined>;
  const save = useAdminMutation({
    mutationFn: async (body: HeroSlideWrite) =>
      slide
        ? unwrap(
            await adminApi.PATCH('/api/v1/admin/hero-slides/{id}', {
              params: { path: { id: slide.id } },
              body,
            }),
          )
        : unwrap(await adminApi.POST('/api/v1/admin/hero-slides', { body })),
    successMessage: slide ? common('saved') : t('createdAddPhoto'),
    invalidate: [adminKeys.resource('hero-slides')],
    onSuccess: () => {
      if (slide) onClose();
    },
  });
  const current = save.data ?? slide;

  return (
    <FormSheet
      open
      onClose={onClose}
      title={slide ? t('edit') : t('new')}
      submitLabel={common('save')}
      busy={save.isPending}
      onSubmit={() => {
        setShown(true);
        if (!isClean(errors)) return;
        save.mutate({
          titleBn: draft.titleBn.trim(),
          titleEn: blankToNull(draft.titleEn),
          subtitleBn: blankToNull(draft.subtitleBn),
          subtitleEn: blankToNull(draft.subtitleEn),
          ctaLabelBn: blankToNull(draft.ctaLabelBn),
          ctaLabelEn: blankToNull(draft.ctaLabelEn),
          ctaHref: blankToNull(draft.ctaHref),
          isActive,
        });
      }}
    >
      {FIELDS.map((field) => (
        <Input
          key={field}
          label={t(`fields.${field}`)}
          hint={field === 'ctaHref' ? t('ctaHrefHint') : undefined}
          required={field === 'titleBn'}
          value={draft[field]}
          error={shown ? message(errors[field]) : undefined}
          onChange={(event) => {
            setDraft((before) => ({ ...before, [field]: event.target.value }));
          }}
        />
      ))}
      <ToggleField label={common('visibleOnSite')} checked={isActive} onChange={setIsActive} />
      {current ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold">{t('photo')}</p>
          {current.image ? (
            <Image
              src={current.image.url}
              alt=""
              width={320}
              height={180}
              className="aspect-video w-full max-w-sm rounded-sm object-cover"
            />
          ) : null}
          <ImageUploader
            label={current.image ? t('replacePhoto') : t('choosePhoto')}
            multiple={false}
            upload={(file, onProgress) =>
              uploadWithProgress({
                path: `/api/v1/admin/hero-slides/${encodeURIComponent(current.id)}/image`,
                method: 'PUT',
                file,
                onProgress,
              })
            }
            onUploaded={() =>
              void client.invalidateQueries({ queryKey: adminKeys.resource('hero-slides') })
            }
          />
        </div>
      ) : (
        <p className="text-sm text-ink-muted">{t('photoAfterSave')}</p>
      )}
    </FormSheet>
  );
}

export function HeroSlidesScreen() {
  const t = useTranslations('adminContent.hero');
  const common = useTranslations('adminCommon');
  const listKey = adminKeys.list('hero-slides');
  const [editing, setEditing] = useState<AdminHeroSlide | 'new' | null>(null);
  const [deleting, setDeleting] = useState<AdminHeroSlide | null>(null);
  const slides = useQuery({
    queryKey: listKey,
    queryFn: async () => unwrap(await adminApi.GET('/api/v1/admin/hero-slides')),
  });
  const reorder = useAdminMutation({
    mutationFn: async (ids: string[]) => {
      const result = await adminApi.PATCH('/api/v1/admin/hero-slides/reorder', { body: { ids } });
      if (!result.response.ok) unwrap(result);
    },
    successMessage: common('orderSaved'),
    optimistic: {
      queryKey: listKey,
      update: (current, ids) => {
        const list = current as AdminHeroSlide[] | undefined;
        return list ? ids.flatMap((id) => list.filter((slide) => slide.id === id)) : current;
      },
    },
  });
  const remove = useAdminMutation({
    mutationFn: async (id: string) => {
      const result = await adminApi.DELETE('/api/v1/admin/hero-slides/{id}', {
        params: { path: { id } },
      });
      if (!result.response.ok) unwrap(result);
    },
    successMessage: common('deleted'),
    invalidate: [adminKeys.resource('hero-slides')],
    onSuccess: () => {
      setDeleting(null);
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
      <QueryState query={slides}>
        {(list) =>
          list.length === 0 ? (
            <AdminEmptyState title={t('empty')} />
          ) : (
            <SortableList
              label={t('title')}
              items={[...list].sort((a, b) => a.sortOrder - b.sortOrder)}
              getId={(slide) => slide.id}
              getName={(slide) => slide.titleBn}
              onReorder={(ids) => {
                reorder.mutate(ids);
              }}
              renderItem={(slide) => (
                <div className="flex flex-wrap items-center gap-3">
                  {slide.image ? (
                    <Image
                      src={slide.image.url}
                      alt=""
                      width={96}
                      height={54}
                      className="aspect-video w-24 rounded-sm object-cover"
                    />
                  ) : (
                    <span
                      aria-hidden
                      className="flex aspect-video w-24 items-center justify-center rounded-sm bg-rice-100 text-rice-700"
                    >
                      <ImageSquareIcon weight="duotone" className="size-6" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{slide.titleBn}</p>
                    {slide.subtitleBn ? (
                      <p className="truncate text-sm text-ink-muted">{slide.subtitleBn}</p>
                    ) : null}
                    {slide.image ? null : (
                      <p className="text-xs font-semibold text-turmeric-800">{t('noPhoto')}</p>
                    )}
                  </div>
                  <StatusPill tone={slide.isActive ? 'success' : 'neutral'}>
                    {slide.isActive ? common('active') : common('inactive')}
                  </StatusPill>
                  <div className="flex">
                    <IconButton
                      label={t('editNamed', { name: slide.titleBn })}
                      icon={<PencilSimpleIcon aria-hidden weight="duotone" className="size-5" />}
                      onClick={() => {
                        setEditing(slide);
                      }}
                    />
                    <IconButton
                      label={t('deleteNamed', { name: slide.titleBn })}
                      icon={<TrashIcon aria-hidden weight="duotone" className="size-5" />}
                      onClick={() => {
                        setDeleting(slide);
                      }}
                      className="hover:text-danger"
                    />
                  </div>
                </div>
              )}
            />
          )
        }
      </QueryState>
      {editing ? (
        <SlideSheet
          slide={editing === 'new' ? null : editing}
          onClose={() => {
            setEditing(null);
          }}
        />
      ) : null}
      <ConfirmDialog
        open={deleting !== null}
        title={t('deleteTitle')}
        body={t('deleteBody', { name: deleting?.titleBn ?? '' })}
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
