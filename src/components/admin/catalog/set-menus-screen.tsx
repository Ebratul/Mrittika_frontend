'use client';

import { PencilSimpleIcon, PlusIcon } from '@phosphor-icons/react/ssr';
import { useQuery } from '@tanstack/react-query';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { AdminEmptyState } from '@/components/admin/admin-empty-state';
import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { SortableList } from '@/components/admin/sortable-list';
import { StatusPill } from '@/components/admin/status-pill';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { Input } from '@/components/ui/input';
import type { Locale } from '@/i18n/routing';
import type { AdminSetMenu, SetMenuWrite } from '@/lib/admin/api-types';
import { blankToNull, optionalUrl } from '@/lib/admin/form-checks';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { useFormMessage } from '@/lib/admin/use-form-message';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { formatTaka, fromPaisa, toPaisa } from '@/lib/format';

import { type MenuDraft, menuDraft, menuItemsBody, MenuSheet } from './menu-sheet';

function SetMenuSheet({ menu, onClose }: { menu: AdminSetMenu | null; onClose: () => void }) {
  const t = useTranslations('adminCatalog.menus');
  const common = useTranslations('adminCommon');
  const message = useFormMessage();
  const [imageUrl, setImageUrl] = useState(menu?.imageUrl ?? '');
  const save = useAdminMutation({
    mutationFn: async (body: SetMenuWrite) =>
      menu
        ? unwrap(
            await adminApi.PATCH('/api/v1/admin/set-menus/{id}', {
              params: { path: { id: menu.id } },
              body,
            }),
          )
        : unwrap(await adminApi.POST('/api/v1/admin/set-menus', { body })),
    successMessage: common('saved'),
    invalidate: [adminKeys.resource('set-menus')],
    onSuccess: onClose,
  });
  const urlError = optionalUrl(imageUrl);
  const toBody = (draft: MenuDraft): SetMenuWrite => ({
    nameBn: draft.nameBn.trim(),
    nameEn: blankToNull(draft.nameEn),
    descriptionBn: blankToNull(draft.descriptionBn),
    descriptionEn: blankToNull(draft.descriptionEn),
    pricePerPerson: fromPaisa(draft.price ?? 0),
    minQty: Number(draft.minimum),
    imageUrl: blankToNull(imageUrl),
    isActive: draft.isActive,
    items: menuItemsBody(draft.items),
  });
  return (
    <MenuSheet
      title={menu ? t('editSet') : t('newSet')}
      initial={menuDraft(menu, menu?.pricePerPerson ?? null, menu?.minQty ?? null)}
      priceLabel={t('pricePerPerson')}
      minimumLabel={t('minQty')}
      busy={save.isPending}
      onClose={onClose}
      onSave={(draft) => {
        if (!urlError) save.mutate(toBody(draft));
      }}
      extra={
        <Input
          label={t('imageUrl')}
          type="url"
          value={imageUrl}
          error={message(urlError)}
          onChange={(event) => {
            setImageUrl(event.target.value);
          }}
        />
      }
    />
  );
}

export function SetMenusScreen() {
  const t = useTranslations('adminCatalog.menus');
  const common = useTranslations('adminCommon');
  const locale = useLocale() as Locale;
  const format = useFormatter();
  const [editing, setEditing] = useState<AdminSetMenu | 'new' | null>(null);
  const listKey = adminKeys.list('set-menus');
  const menus = useQuery({
    queryKey: listKey,
    queryFn: async () => unwrap(await adminApi.GET('/api/v1/admin/set-menus')),
  });
  const reorder = useAdminMutation({
    mutationFn: async (ids: string[]) => {
      const result = await adminApi.PATCH('/api/v1/admin/set-menus/reorder', { body: { ids } });
      if (!result.response.ok) unwrap(result);
    },
    successMessage: common('orderSaved'),
    optimistic: {
      queryKey: listKey,
      update: (current, ids) => {
        const list = current as AdminSetMenu[] | undefined;
        return list ? ids.flatMap((id) => list.filter((menu) => menu.id === id)) : current;
      },
    },
  });

  return (
    <>
      <PageHeader
        title={t('setTitle')}
        description={t('setIntro')}
        actions={
          <Button
            onClick={() => {
              setEditing('new');
            }}
          >
            <PlusIcon aria-hidden className="size-5" />
            {t('newSet')}
          </Button>
        }
      />
      <QueryState query={menus}>
        {(list) =>
          list.length === 0 ? (
            <AdminEmptyState title={t('emptySet')} />
          ) : (
            <SortableList
              label={t('setTitle')}
              items={[...list].sort((a, b) => a.sortOrder - b.sortOrder)}
              getId={(menu) => menu.id}
              getName={(menu) => menu.nameBn}
              onReorder={(ids) => {
                reorder.mutate(ids);
              }}
              renderItem={(menu) => (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{menu.nameBn}</p>
                    <p className="text-sm text-ink-muted">
                      {t('perPersonLine', {
                        price: formatTaka(toPaisa(menu.pricePerPerson), locale),
                        min: format.number(menu.minQty),
                        items: menu.items.length,
                      })}
                    </p>
                  </div>
                  <StatusPill tone={menu.isActive ? 'success' : 'neutral'}>
                    {menu.isActive ? common('active') : common('inactive')}
                  </StatusPill>
                  <IconButton
                    label={t('editNamed', { name: menu.nameBn })}
                    icon={<PencilSimpleIcon aria-hidden weight="duotone" className="size-5" />}
                    onClick={() => {
                      setEditing(menu);
                    }}
                  />
                </div>
              )}
            />
          )
        }
      </QueryState>
      {editing ? (
        <SetMenuSheet
          menu={editing === 'new' ? null : editing}
          onClose={() => {
            setEditing(null);
          }}
        />
      ) : null}
    </>
  );
}
