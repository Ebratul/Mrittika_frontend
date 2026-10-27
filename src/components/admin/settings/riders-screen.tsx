'use client';

import { PencilSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react/ssr';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { AdminEmptyState } from '@/components/admin/admin-empty-state';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { DataTable, type DataTableColumn } from '@/components/admin/data-table';
import { FormSheet } from '@/components/admin/form-sheet';
import { PageHeader } from '@/components/admin/page-header';
import { StatusPill } from '@/components/admin/status-pill';
import { ToggleField } from '@/components/admin/toggle-field';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { AdminRider, RiderWrite } from '@/lib/admin/api-types';
import { blankToNull, isClean, optionalText, requiredText } from '@/lib/admin/form-checks';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { useFormMessage } from '@/lib/admin/use-form-message';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';

const PHONE = /^01[3-9]\d{8}$/;

function RiderSheet({ rider, onClose }: { rider: AdminRider | null; onClose: () => void }) {
  const t = useTranslations('adminSettings.riders');
  const common = useTranslations('adminCommon');
  const message = useFormMessage();
  const [name, setName] = useState(rider?.name ?? '');
  const [phone, setPhone] = useState(rider?.phone ?? '');
  const [notes, setNotes] = useState(rider?.notes ?? '');
  const [isActive, setIsActive] = useState(rider?.isActive ?? true);
  const [shown, setShown] = useState(false);
  const errors = {
    name: requiredText(name, 60),
    phone: phone.trim() === '' || PHONE.test(phone.trim()) ? undefined : 'invalidPhone',
    notes: optionalText(notes, 500),
  };
  const show = (error: string | undefined) => (shown ? message(error) : undefined);
  const save = useAdminMutation({
    mutationFn: async (body: RiderWrite) =>
      rider
        ? unwrap(
            await adminApi.PATCH('/api/v1/admin/riders/{id}', {
              params: { path: { id: rider.id } },
              body,
            }),
          )
        : unwrap(await adminApi.POST('/api/v1/admin/riders', { body })),
    successMessage: common('saved'),
    invalidate: [adminKeys.resource('riders')],
    onSuccess: onClose,
  });
  return (
    <FormSheet
      open
      onClose={onClose}
      title={rider ? t('edit') : t('new')}
      submitLabel={common('save')}
      busy={save.isPending}
      onSubmit={() => {
        setShown(true);
        if (!isClean(errors)) return;
        save.mutate({
          name: name.trim(),
          phone: blankToNull(phone),
          notes: blankToNull(notes),
          isActive,
        });
      }}
    >
      <Input
        label={t('name')}
        required
        value={name}
        error={show(errors.name)}
        onChange={(event) => {
          setName(event.target.value);
        }}
      />
      <Input
        label={t('phone')}
        inputMode="tel"
        value={phone}
        error={show(errors.phone)}
        onChange={(event) => {
          setPhone(event.target.value);
        }}
      />
      <Textarea
        label={t('notes')}
        value={notes}
        error={show(errors.notes)}
        onChange={(event) => {
          setNotes(event.target.value);
        }}
      />
      <ToggleField
        label={t('active')}
        hint={t('activeHint')}
        checked={isActive}
        onChange={setIsActive}
      />
    </FormSheet>
  );
}

export function RidersScreen() {
  const t = useTranslations('adminSettings.riders');
  const common = useTranslations('adminCommon');
  const [editing, setEditing] = useState<AdminRider | 'new' | null>(null);
  const [deleting, setDeleting] = useState<AdminRider | null>(null);
  const riders = useQuery({
    queryKey: adminKeys.list('riders'),
    queryFn: async () => unwrap(await adminApi.GET('/api/v1/admin/riders')),
  });
  const remove = useAdminMutation({
    mutationFn: async (id: string) => {
      const result = await adminApi.DELETE('/api/v1/admin/riders/{id}', {
        params: { path: { id } },
      });
      if (!result.response.ok) unwrap(result);
    },
    successMessage: common('deleted'),
    invalidate: [adminKeys.resource('riders')],
    onSuccess: () => {
      setDeleting(null);
    },
  });
  const columns = useMemo<DataTableColumn<AdminRider>[]>(
    () => [
      {
        id: 'name',
        header: t('name'),
        cell: (rider) => <span className="font-semibold">{rider.name}</span>,
        csv: (rider) => rider.name,
      },
      {
        id: 'phone',
        header: t('phone'),
        cell: (rider) => <span className="tabular">{rider.phone ?? '—'}</span>,
        csv: (rider) => rider.phone,
      },
      {
        id: 'account',
        header: t('account'),
        hideOnMobile: true,
        cell: (rider) => (rider.hasAccount ? t('hasAccount') : t('noAccount')),
      },
      {
        id: 'status',
        header: t('status'),
        cell: (rider) => (
          <StatusPill tone={rider.isActive ? 'success' : 'neutral'}>
            {rider.isActive ? common('active') : common('inactive')}
          </StatusPill>
        ),
        csv: (rider) => (rider.isActive ? 'active' : 'inactive'),
      },
      {
        id: 'actions',
        header: common('actions'),
        align: 'end',
        cell: (rider) => (
          <div className="flex justify-end">
            <IconButton
              label={t('editNamed', { name: rider.name })}
              icon={<PencilSimpleIcon aria-hidden weight="duotone" className="size-5" />}
              onClick={() => {
                setEditing(rider);
              }}
            />
            <IconButton
              label={t('deleteNamed', { name: rider.name })}
              icon={<TrashIcon aria-hidden weight="duotone" className="size-5" />}
              onClick={() => {
                setDeleting(rider);
              }}
              className="hover:text-danger"
            />
          </div>
        ),
      },
    ],
    [t, common],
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
      <DataTable
        caption={t('title')}
        columns={columns}
        rows={riders.data ?? []}
        getRowId={(rider) => rider.id}
        isLoading={riders.isPending}
        csvFilename="riders.csv"
        empty={<AdminEmptyState title={t('empty')} />}
      />
      {editing ? (
        <RiderSheet
          rider={editing === 'new' ? null : editing}
          onClose={() => {
            setEditing(null);
          }}
        />
      ) : null}
      <ConfirmDialog
        open={deleting !== null}
        title={t('deleteTitle')}
        body={t('deleteBody', { name: deleting?.name ?? '' })}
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
