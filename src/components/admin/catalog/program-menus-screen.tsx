'use client';

import { PencilSimpleIcon, PlusIcon } from '@phosphor-icons/react/ssr';
import { useQuery } from '@tanstack/react-query';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { AdminEmptyState } from '@/components/admin/admin-empty-state';
import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { StatusPill } from '@/components/admin/status-pill';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import type { Locale } from '@/i18n/routing';
import type { AdminProgramMenu, ProgramMenuWrite } from '@/lib/admin/api-types';
import { blankToNull } from '@/lib/admin/form-checks';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { formatTaka, fromPaisa, toPaisa } from '@/lib/format';

import { type MenuDraft, menuDraft, menuItemsBody, MenuSheet } from './menu-sheet';

const TIERS = ['BASIC', 'STANDARD', 'PREMIUM'] as const;
type Tier = (typeof TIERS)[number];

function ProgramMenuSheet({
  menu,
  freeTiers,
  onClose,
}: {
  menu: AdminProgramMenu | null;
  freeTiers: readonly Tier[];
  onClose: () => void;
}) {
  const t = useTranslations('adminCatalog.menus');
  const common = useTranslations('adminCommon');
  const [tier, setTier] = useState<Tier>(menu?.tier ?? freeTiers[0] ?? 'BASIC');
  const save = useAdminMutation({
    mutationFn: async (body: ProgramMenuWrite) =>
      menu
        ? unwrap(
            await adminApi.PATCH('/api/v1/admin/program-menus/{id}', {
              params: { path: { id: menu.id } },
              body,
            }),
          )
        : unwrap(await adminApi.POST('/api/v1/admin/program-menus', { body })),
    successMessage: common('saved'),
    invalidate: [adminKeys.resource('program-menus')],
    onSuccess: onClose,
  });
  const toBody = (draft: MenuDraft): ProgramMenuWrite => ({
    tier,
    nameBn: draft.nameBn.trim(),
    nameEn: blankToNull(draft.nameEn),
    descriptionBn: blankToNull(draft.descriptionBn),
    descriptionEn: blankToNull(draft.descriptionEn),
    perHeadPrice: fromPaisa(draft.price ?? 0),
    minGuests: Number(draft.minimum),
    isActive: draft.isActive,
    items: menuItemsBody(draft.items),
  });
  return (
    <MenuSheet
      title={menu ? t('editProgram') : t('newProgram')}
      initial={menuDraft(menu, menu?.perHeadPrice ?? null, menu?.minGuests ?? null)}
      priceLabel={t('perHeadPrice')}
      minimumLabel={t('minGuests')}
      busy={save.isPending}
      onClose={onClose}
      onSave={(draft) => {
        save.mutate(toBody(draft));
      }}
      extra={
        <Select
          label={t('tier')}
          value={tier}
          onChange={(event) => {
            setTier(event.target.value as Tier);
          }}
          options={TIERS.filter((value) => value === menu?.tier || freeTiers.includes(value)).map(
            (value) => ({ value, label: t(`tiers.${value}`) }),
          )}
        />
      }
    />
  );
}

/** One program menu per tier, laid out like the printed menu card a customer is shown. */
export function ProgramMenusScreen() {
  const t = useTranslations('adminCatalog.menus');
  const common = useTranslations('adminCommon');
  const locale = useLocale() as Locale;
  const format = useFormatter();
  const [editing, setEditing] = useState<AdminProgramMenu | 'new' | null>(null);
  const menus = useQuery({
    queryKey: adminKeys.list('program-menus'),
    queryFn: async () => unwrap(await adminApi.GET('/api/v1/admin/program-menus')),
  });
  const used = new Set((menus.data ?? []).map((menu) => menu.tier));
  const freeTiers = TIERS.filter((tier) => !used.has(tier));

  return (
    <>
      <PageHeader
        title={t('programTitle')}
        description={t('programIntro')}
        actions={
          freeTiers.length > 0 ? (
            <Button
              onClick={() => {
                setEditing('new');
              }}
            >
              <PlusIcon aria-hidden className="size-5" />
              {t('newProgram')}
            </Button>
          ) : null
        }
      />
      <QueryState query={menus}>
        {(list) =>
          list.length === 0 ? (
            <AdminEmptyState title={t('emptyProgram')} />
          ) : (
            <ol className="flex flex-col gap-4">
              {[...list]
                .sort((a, b) => TIERS.indexOf(a.tier) - TIERS.indexOf(b.tier))
                .map((menu) => (
                  <li key={menu.id} className="rounded-md border border-line bg-surface p-4 sm:p-5">
                    <div className="flex flex-wrap items-start gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold tracking-wide text-earth-700 uppercase">
                          {t(`tiers.${menu.tier}`)}
                        </p>
                        <h2 className="text-xl font-semibold">{menu.nameBn}</h2>
                        <p className="text-sm text-ink-muted">
                          {t('perHeadLine', {
                            price: formatTaka(toPaisa(menu.perHeadPrice), locale),
                            guests: format.number(menu.minGuests),
                          })}
                        </p>
                      </div>
                      <StatusPill tone={menu.isActive ? 'success' : 'neutral'}>
                        {menu.isActive ? common('active') : common('inactive')}
                      </StatusPill>
                      <Button
                        variant="secondary"
                        onClick={() => {
                          setEditing(menu);
                        }}
                      >
                        <PencilSimpleIcon aria-hidden weight="duotone" className="size-5" />
                        {common('edit')}
                      </Button>
                    </div>
                    {menu.items.length > 0 ? (
                      <ul className="mt-3 grid gap-x-6 gap-y-1 border-t border-dashed border-line pt-3 text-sm sm:grid-cols-2">
                        {menu.items.map((item) => (
                          <li key={item.id}>{item.nameBn}</li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                ))}
            </ol>
          )
        }
      </QueryState>
      {editing ? (
        <ProgramMenuSheet
          menu={editing === 'new' ? null : editing}
          freeTiers={freeTiers}
          onClose={() => {
            setEditing(null);
          }}
        />
      ) : null}
    </>
  );
}
