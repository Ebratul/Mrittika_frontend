'use client';

import { PencilSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { AdminEmptyState } from '@/components/admin/admin-empty-state';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { FormSheet } from '@/components/admin/form-sheet';
import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { SortableList } from '@/components/admin/sortable-list';
import { StatusPill } from '@/components/admin/status-pill';
import { ToggleField } from '@/components/admin/toggle-field';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import type { AdminCategory, CategoryType, CategoryWrite } from '@/lib/admin/api-types';
import {
  blankToNull,
  isClean,
  optionalText,
  optionalUrl,
  requiredText,
} from '@/lib/admin/form-checks';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { useAdminCategories } from '@/lib/admin/use-catalog';
import { useFormMessage } from '@/lib/admin/use-form-message';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';

const TYPES: readonly CategoryType[] = ['DALA', 'A_LA_CARTE', 'SEASONAL', 'PROGRAM', 'SET'];

interface Draft {
  nameBn: string;
  nameEn: string;
  type: CategoryType;
  parentId: string;
  iconUrl: string;
  imageUrl: string;
  isActive: boolean;
  regenerateSlug: boolean;
}

function draftOf(category: AdminCategory | null): Draft {
  return {
    nameBn: category?.nameBn ?? '',
    nameEn: category?.nameEn ?? '',
    type: category?.type ?? 'A_LA_CARTE',
    parentId: category?.parentId ?? '',
    iconUrl: category?.iconUrl ?? '',
    imageUrl: category?.imageUrl ?? '',
    isActive: category?.isActive ?? true,
    regenerateSlug: false,
  };
}

function CategorySheet({
  category,
  parents,
  onClose,
}: {
  category: AdminCategory | null;
  parents: readonly AdminCategory[];
  onClose: () => void;
}) {
  const t = useTranslations('adminCatalog.categories');
  const common = useTranslations('adminCommon');
  const message = useFormMessage();
  const [draft, setDraft] = useState(() => draftOf(category));
  const [shown, setShown] = useState(false);
  const errors = {
    nameBn: requiredText(draft.nameBn, 80),
    nameEn: optionalText(draft.nameEn, 80),
    iconUrl: optionalUrl(draft.iconUrl),
    imageUrl: optionalUrl(draft.imageUrl),
  };
  const set = (change: Partial<Draft>) => {
    setDraft((current) => ({ ...current, ...change }));
  };

  const save = useAdminMutation({
    mutationFn: async (body: CategoryWrite) =>
      category
        ? unwrap(
            await adminApi.PATCH('/api/v1/admin/categories/{id}', {
              params: { path: { id: category.id } },
              body,
            }),
          )
        : unwrap(await adminApi.POST('/api/v1/admin/categories', { body })),
    successMessage: common('saved'),
    invalidate: [adminKeys.resource('categories')],
    onSuccess: onClose,
  });

  return (
    <FormSheet
      open
      onClose={onClose}
      title={category ? t('edit') : t('new')}
      submitLabel={common('save')}
      busy={save.isPending}
      onSubmit={() => {
        setShown(true);
        if (!isClean(errors)) return;
        save.mutate({
          nameBn: draft.nameBn.trim(),
          nameEn: blankToNull(draft.nameEn),
          type: draft.type,
          parentId: draft.parentId || null,
          iconUrl: blankToNull(draft.iconUrl),
          imageUrl: blankToNull(draft.imageUrl),
          isActive: draft.isActive,
          ...(category && draft.regenerateSlug ? { regenerateSlug: true } : {}),
        });
      }}
    >
      <Input
        label={common('nameBn')}
        required
        value={draft.nameBn}
        error={shown ? message(errors.nameBn) : undefined}
        onChange={(event) => {
          set({ nameBn: event.target.value });
        }}
      />
      <Input
        label={common('nameEn')}
        value={draft.nameEn}
        error={shown ? message(errors.nameEn) : undefined}
        onChange={(event) => {
          set({ nameEn: event.target.value });
        }}
      />
      <Select
        label={t('type')}
        value={draft.type}
        onChange={(event) => {
          set({ type: event.target.value as CategoryType });
        }}
        options={TYPES.map((value) => ({ value, label: t(`types.${value}`) }))}
      />
      <Select
        label={t('parent')}
        value={draft.parentId}
        onChange={(event) => {
          set({ parentId: event.target.value });
        }}
        options={[
          { value: '', label: t('topLevel') },
          ...parents
            .filter((parent) => parent.id !== category?.id)
            .map((parent) => ({ value: parent.id, label: parent.nameBn })),
        ]}
      />
      <Input
        label={t('iconUrl')}
        hint={t('urlHint')}
        type="url"
        value={draft.iconUrl}
        error={shown ? message(errors.iconUrl) : undefined}
        onChange={(event) => {
          set({ iconUrl: event.target.value });
        }}
      />
      <Input
        label={t('imageUrl')}
        hint={t('urlHint')}
        type="url"
        value={draft.imageUrl}
        error={shown ? message(errors.imageUrl) : undefined}
        onChange={(event) => {
          set({ imageUrl: event.target.value });
        }}
      />
      <ToggleField
        label={common('visibleOnSite')}
        checked={draft.isActive}
        onChange={(isActive) => {
          set({ isActive });
        }}
      />
      {category ? (
        <ToggleField
          label={t('regenerateSlug')}
          hint={t('regenerateSlugHint', { slug: category.slug })}
          checked={draft.regenerateSlug}
          onChange={(regenerateSlug) => {
            set({ regenerateSlug });
          }}
        />
      ) : null}
    </FormSheet>
  );
}

export function CategoriesScreen() {
  const t = useTranslations('adminCatalog.categories');
  const common = useTranslations('adminCommon');
  const categories = useAdminCategories();
  const listKey = adminKeys.list('categories');
  const [editing, setEditing] = useState<AdminCategory | 'new' | null>(null);
  const [deleting, setDeleting] = useState<AdminCategory | null>(null);

  const reorder = useAdminMutation({
    mutationFn: async ({ parentId, ids }: { parentId: string | null; ids: string[] }) =>
      unwrap(await adminApi.PATCH('/api/v1/admin/categories/reorder', { body: { parentId, ids } })),
    successMessage: common('orderSaved'),
    optimistic: {
      queryKey: listKey,
      update: (current, { ids }) => {
        const list = current as AdminCategory[] | undefined;
        if (!list) return current;
        const order = new Map(ids.map((id, index) => [id, index]));
        return list.map((category) => {
          const at = order.get(category.id);
          return at === undefined ? category : { ...category, sortOrder: at };
        });
      },
    },
    invalidate: [adminKeys.resource('categories')],
  });
  const remove = useAdminMutation({
    mutationFn: async (id: string) => {
      const result = await adminApi.DELETE('/api/v1/admin/categories/{id}', {
        params: { path: { id } },
      });
      if (!result.response.ok) unwrap(result);
    },
    successMessage: common('deleted'),
    invalidate: [adminKeys.resource('categories')],
    onSuccess: () => {
      setDeleting(null);
    },
  });

  const row = (category: AdminCategory) => (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{category.nameBn}</p>
        <p className="text-sm text-ink-muted">
          {[
            category.nameEn,
            t(`types.${category.type}`),
            t('productCount', { count: category.productCount }),
          ]
            .filter(Boolean)
            .join(' · ')}
        </p>
      </div>
      <StatusPill tone={category.isActive ? 'success' : 'neutral'}>
        {category.isActive ? common('active') : common('inactive')}
      </StatusPill>
      <div className="flex">
        <IconButton
          label={t('editNamed', { name: category.nameBn })}
          icon={<PencilSimpleIcon aria-hidden weight="duotone" className="size-5" />}
          onClick={() => {
            setEditing(category);
          }}
        />
        <IconButton
          label={t('deleteNamed', { name: category.nameBn })}
          icon={<TrashIcon aria-hidden weight="duotone" className="size-5" />}
          disabled={category.productCount > 0}
          title={category.productCount > 0 ? t('notEmpty') : undefined}
          onClick={() => {
            setDeleting(category);
          }}
          className="hover:text-danger"
        />
      </div>
    </div>
  );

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
      <QueryState query={categories}>
        {(list) => {
          const sorted = [...list].sort((a, b) => a.sortOrder - b.sortOrder);
          const top = sorted.filter((category) => category.parentId === null);
          if (top.length === 0) return <AdminEmptyState title={t('empty')} />;
          return (
            <div className="flex flex-col gap-6">
              <SortableList
                label={t('title')}
                items={top}
                getId={(category) => category.id}
                getName={(category) => category.nameBn}
                renderItem={row}
                onReorder={(ids) => {
                  reorder.mutate({ parentId: null, ids });
                }}
              />
              {top.map((parent) => {
                const children = sorted.filter((category) => category.parentId === parent.id);
                if (children.length === 0) return null;
                return (
                  <section key={parent.id} aria-label={t('childrenOf', { name: parent.nameBn })}>
                    <h2 className="mb-2 font-semibold">
                      {t('childrenOf', { name: parent.nameBn })}
                    </h2>
                    <SortableList
                      label={t('childrenOf', { name: parent.nameBn })}
                      items={children}
                      getId={(category) => category.id}
                      getName={(category) => category.nameBn}
                      renderItem={row}
                      onReorder={(ids) => {
                        reorder.mutate({ parentId: parent.id, ids });
                      }}
                    />
                  </section>
                );
              })}
            </div>
          );
        }}
      </QueryState>
      {editing ? (
        <CategorySheet
          category={editing === 'new' ? null : editing}
          parents={(categories.data ?? []).filter((category) => category.parentId === null)}
          onClose={() => {
            setEditing(null);
          }}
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
