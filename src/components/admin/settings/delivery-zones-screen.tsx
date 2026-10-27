'use client';

import { PencilSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react/ssr';
import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { AdminEmptyState } from '@/components/admin/admin-empty-state';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { FormSheet } from '@/components/admin/form-sheet';
import { MoneyInput } from '@/components/admin/money-input';
import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { SortableList } from '@/components/admin/sortable-list';
import { StatusPill } from '@/components/admin/status-pill';
import { ToggleField } from '@/components/admin/toggle-field';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { Input } from '@/components/ui/input';
import type { Locale } from '@/i18n/routing';
import type { AdminZone, ZoneWrite } from '@/lib/admin/api-types';
import {
  blankToNull,
  isClean,
  optionalText,
  requiredAmount,
  requiredText,
} from '@/lib/admin/form-checks';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { useFormMessage } from '@/lib/admin/use-form-message';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { formatTaka, fromPaisa, toPaisa } from '@/lib/format';

function ZoneSheet({ zone, onClose }: { zone: AdminZone | null; onClose: () => void }) {
  const t = useTranslations('adminSettings.zones');
  const common = useTranslations('adminCommon');
  const message = useFormMessage();
  const [nameBn, setNameBn] = useState(zone?.nameBn ?? '');
  const [nameEn, setNameEn] = useState(zone?.nameEn ?? '');
  const [charge, setCharge] = useState<number | null>(zone ? toPaisa(zone.suggestedCharge) : null);
  const [isActive, setIsActive] = useState(zone?.isActive ?? true);
  const [shown, setShown] = useState(false);
  const errors = {
    nameBn: requiredText(nameBn, 80),
    nameEn: optionalText(nameEn, 80),
    charge: charge === 0 ? undefined : requiredAmount(charge),
  };
  const show = (error: string | undefined) => (shown ? message(error) : undefined);
  const save = useAdminMutation({
    mutationFn: async (body: ZoneWrite) =>
      zone
        ? unwrap(
            await adminApi.PATCH('/api/v1/admin/delivery-zones/{id}', {
              params: { path: { id: zone.id } },
              body,
            }),
          )
        : unwrap(await adminApi.POST('/api/v1/admin/delivery-zones', { body })),
    successMessage: common('saved'),
    invalidate: [adminKeys.resource('delivery-zones')],
    onSuccess: onClose,
  });
  return (
    <FormSheet
      open
      onClose={onClose}
      title={zone ? t('edit') : t('new')}
      submitLabel={common('save')}
      busy={save.isPending}
      onSubmit={() => {
        setShown(true);
        if (!isClean(errors) || charge === null) return;
        save.mutate({
          nameBn: nameBn.trim(),
          nameEn: blankToNull(nameEn),
          suggestedCharge: fromPaisa(charge),
          isActive,
        });
      }}
    >
      <Input
        label={common('nameBn')}
        required
        value={nameBn}
        error={show(errors.nameBn)}
        onChange={(event) => {
          setNameBn(event.target.value);
        }}
      />
      <Input
        label={common('nameEn')}
        value={nameEn}
        error={show(errors.nameEn)}
        onChange={(event) => {
          setNameEn(event.target.value);
        }}
      />
      <MoneyInput
        label={t('suggestedCharge')}
        hint={t('suggestedChargeHint')}
        required
        value={charge}
        error={show(errors.charge)}
        onChange={setCharge}
      />
      <ToggleField label={t('active')} checked={isActive} onChange={setIsActive} />
    </FormSheet>
  );
}

/** Areas the shop delivers to and the charge to suggest; the real charge is set per order after it is placed. */
export function DeliveryZonesScreen() {
  const t = useTranslations('adminSettings.zones');
  const common = useTranslations('adminCommon');
  const locale = useLocale() as Locale;
  const listKey = adminKeys.list('delivery-zones');
  const [editing, setEditing] = useState<AdminZone | 'new' | null>(null);
  const [deleting, setDeleting] = useState<AdminZone | null>(null);
  const zones = useQuery({
    queryKey: listKey,
    queryFn: async () => unwrap(await adminApi.GET('/api/v1/admin/delivery-zones')),
  });
  const reorder = useAdminMutation({
    mutationFn: async (ids: string[]) => {
      const result = await adminApi.PATCH('/api/v1/admin/delivery-zones/reorder', {
        body: { ids },
      });
      if (!result.response.ok) unwrap(result);
    },
    successMessage: common('orderSaved'),
    optimistic: {
      queryKey: listKey,
      update: (current, ids) => {
        const list = current as AdminZone[] | undefined;
        return list ? ids.flatMap((id) => list.filter((zone) => zone.id === id)) : current;
      },
    },
  });
  const remove = useAdminMutation({
    mutationFn: async (id: string) => {
      const result = await adminApi.DELETE('/api/v1/admin/delivery-zones/{id}', {
        params: { path: { id } },
      });
      if (!result.response.ok) unwrap(result);
    },
    successMessage: common('deleted'),
    invalidate: [adminKeys.resource('delivery-zones')],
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
      <QueryState query={zones}>
        {(list) =>
          list.length === 0 ? (
            <AdminEmptyState title={t('empty')} />
          ) : (
            <SortableList
              label={t('title')}
              items={[...list].sort((a, b) => a.sortOrder - b.sortOrder)}
              getId={(zone) => zone.id}
              getName={(zone) => zone.nameBn}
              onReorder={(ids) => {
                reorder.mutate(ids);
              }}
              renderItem={(zone) => (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{zone.nameBn}</p>
                    {zone.nameEn ? <p className="text-sm text-ink-muted">{zone.nameEn}</p> : null}
                  </div>
                  <span className="text-sm tabular">
                    {t('chargeLine', { amount: formatTaka(toPaisa(zone.suggestedCharge), locale) })}
                  </span>
                  <StatusPill tone={zone.isActive ? 'success' : 'neutral'}>
                    {zone.isActive ? common('active') : common('inactive')}
                  </StatusPill>
                  <div className="flex">
                    <IconButton
                      label={t('editNamed', { name: zone.nameBn })}
                      icon={<PencilSimpleIcon aria-hidden weight="duotone" className="size-5" />}
                      onClick={() => {
                        setEditing(zone);
                      }}
                    />
                    <IconButton
                      label={t('deleteNamed', { name: zone.nameBn })}
                      icon={<TrashIcon aria-hidden weight="duotone" className="size-5" />}
                      onClick={() => {
                        setDeleting(zone);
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
        <ZoneSheet
          zone={editing === 'new' ? null : editing}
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
