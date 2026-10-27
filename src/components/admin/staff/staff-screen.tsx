'use client';

import { KeyIcon, PencilSimpleIcon, PlusIcon, PowerIcon } from '@phosphor-icons/react/ssr';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useFormatter, useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { FilterSelect } from '@/components/admin/accounts/range-filter';
import { AdminEmptyState } from '@/components/admin/admin-empty-state';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { DataTable, type DataTableColumn } from '@/components/admin/data-table';
import { FormSheet } from '@/components/admin/form-sheet';
import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { StatusPill } from '@/components/admin/status-pill';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { oneOf } from '@/lib/admin/accounts/enums';
import type { StaffCreate, StaffMember } from '@/lib/admin/accounts/types';
import { useFieldMessage } from '@/lib/admin/accounts/use-field-message';
import { isClean, requiredText } from '@/lib/admin/form-checks';
import { STAFF_ROLES, type StaffRole } from '@/lib/admin/permissions';
import { adminKeys } from '@/lib/admin/query-keys';
import { useStaffSession } from '@/lib/admin/staff-session';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { useDebounced } from '@/lib/admin/use-debounced';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';

const PAGE_SIZE = 24;
const PHONE = /^01[3-9]\d{8}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface TemporaryPassword {
  name: string;
  password: string;
}

function StaffSheet({
  member,
  onClose,
  onCreated,
}: {
  member: StaffMember | null;
  onClose: () => void;
  onCreated: (result: TemporaryPassword) => void;
}) {
  const t = useTranslations('adminStaff');
  const roles = useTranslations('adminShell.roles');
  const common = useTranslations('adminCommon');
  const message = useFieldMessage();
  const [name, setName] = useState(member?.name ?? '');
  const [email, setEmail] = useState(member?.email ?? '');
  const [phone, setPhone] = useState(member?.phone ?? '');
  const [role, setRole] = useState<StaffRole>(member?.role ?? 'KITCHEN');
  const [riderId, setRiderId] = useState(member?.riderId ?? '');
  const [shown, setShown] = useState(false);
  const riders = useQuery({
    queryKey: adminKeys.list('riders'),
    queryFn: async () => unwrap(await adminApi.GET('/api/v1/admin/riders')),
    enabled: role === 'RIDER',
  });
  const errors = {
    name: requiredText(name, 100),
    email: member ? undefined : EMAIL.test(email.trim()) ? undefined : 'invalidEmail',
    phone: phone.trim() === '' || PHONE.test(phone.trim()) ? undefined : 'invalidPhone',
    riderId: role === 'RIDER' && !riderId ? 'required' : undefined,
  };
  const show = (error: string | undefined) => (shown ? message(error) : undefined);
  const create = useAdminMutation({
    mutationFn: async (body: StaffCreate) =>
      unwrap(await adminApi.POST('/api/v1/admin/staff', { body })),
    successMessage: t('created'),
    invalidate: [adminKeys.resource('staff')],
    onSuccess: (result) => {
      onCreated({ name: result.user.name, password: result.temporaryPassword });
      onClose();
    },
  });
  const update = useAdminMutation({
    mutationFn: async (id: string) =>
      unwrap(
        await adminApi.PATCH('/api/v1/admin/staff/{id}', {
          params: { path: { id } },
          body: {
            name: name.trim(),
            phone: phone.trim() || null,
            role,
            riderId: role === 'RIDER' ? riderId || null : null,
          },
        }),
      ),
    successMessage: common('saved'),
    invalidate: [adminKeys.resource('staff')],
    onSuccess: onClose,
  });
  return (
    <FormSheet
      open
      onClose={onClose}
      title={member ? t('edit') : t('new')}
      description={member ? t('editHint') : t('newHint')}
      submitLabel={common('save')}
      busy={create.isPending || update.isPending}
      onSubmit={() => {
        setShown(true);
        if (!isClean(errors)) return;
        if (member) {
          update.mutate(member.id);
          return;
        }
        create.mutate({
          name: name.trim(),
          email: email.trim(),
          role,
          ...(phone.trim() ? { phone: phone.trim() } : {}),
          ...(role === 'RIDER' && riderId ? { riderId } : {}),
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
        label={t('email')}
        type="email"
        required
        disabled={member !== null}
        value={email}
        error={show(errors.email)}
        onChange={(event) => {
          setEmail(event.target.value);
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
      <Select
        label={t('role')}
        value={role}
        options={STAFF_ROLES.map((code) => ({ value: code, label: roles(code) }))}
        onChange={(event) => {
          setRole(oneOf(STAFF_ROLES, event.target.value) ?? 'KITCHEN');
        }}
      />
      {role === 'RIDER' ? (
        <Select
          label={t('rider')}
          value={riderId}
          placeholder={t('pickRider')}
          options={(riders.data ?? []).map((rider) => ({ value: rider.id, label: rider.name }))}
          error={show(errors.riderId)}
          onChange={(event) => {
            setRiderId(event.target.value);
          }}
        />
      ) : null}
    </FormSheet>
  );
}

type PendingAction = { kind: 'toggle' | 'reset'; member: StaffMember };

export function StaffScreen() {
  const t = useTranslations('adminStaff');
  const roles = useTranslations('adminShell.roles');
  const labels = useTranslations('adminAccounts');
  const common = useTranslations('adminCommon');
  const format = useFormatter();
  const { user } = useStaffSession();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [active, setActive] = useState('');
  const [editing, setEditing] = useState<StaffMember | 'new' | null>(null);
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [temporary, setTemporary] = useState<TemporaryPassword | null>(null);
  const q = useDebounced(search.trim());
  const params = useMemo(() => {
    const roleCode = oneOf(STAFF_ROLES, role);
    const activeValue = oneOf(['true', 'false'] as const, active);
    return {
      page,
      pageSize: PAGE_SIZE,
      ...(q ? { q } : {}),
      ...(roleCode ? { role: roleCode } : {}),
      ...(activeValue ? { isActive: activeValue } : {}),
    };
  }, [page, q, role, active]);
  const staff = useQuery({
    queryKey: adminKeys.list('staff', params),
    queryFn: async () =>
      unwrap(await adminApi.GET('/api/v1/admin/staff', { params: { query: params } })),
    placeholderData: keepPreviousData,
  });
  const toggle = useAdminMutation({
    mutationFn: async (member: StaffMember) =>
      member.isActive
        ? unwrap(
            await adminApi.POST('/api/v1/admin/staff/{id}/deactivate', {
              params: { path: { id: member.id } },
            }),
          )
        : unwrap(
            await adminApi.POST('/api/v1/admin/staff/{id}/activate', {
              params: { path: { id: member.id } },
            }),
          ),
    successMessage: (result) => (result.isActive ? t('activated') : t('deactivated')),
    invalidate: [adminKeys.resource('staff')],
    onSuccess: () => {
      setPending(null);
    },
  });
  const reset = useAdminMutation({
    mutationFn: async (member: StaffMember) => ({
      name: member.name,
      password: unwrap(
        await adminApi.POST('/api/v1/admin/staff/{id}/reset-password', {
          params: { path: { id: member.id } },
        }),
      ).temporaryPassword,
    }),
    successMessage: t('resetDone'),
    invalidate: [adminKeys.resource('staff')],
    onSuccess: (result) => {
      setPending(null);
      setTemporary(result);
    },
  });
  const columns = useMemo<DataTableColumn<StaffMember>[]>(
    () => [
      {
        id: 'name',
        header: t('name'),
        cell: (member) => (
          <div className="flex flex-col">
            <span className="font-semibold">{member.name}</span>
            <span className="text-sm text-ink-muted">{member.email}</span>
          </div>
        ),
        csv: (member) => member.name,
      },
      {
        id: 'role',
        header: t('role'),
        cell: (member) => roles(member.role),
        csv: (member) => member.role,
      },
      {
        id: 'status',
        header: t('status'),
        cell: (member) => (
          <div className="flex flex-wrap gap-1">
            <StatusPill tone={member.isActive ? 'success' : 'neutral'}>
              {member.isActive ? t('active') : t('inactive')}
            </StatusPill>
            {member.mustChangePassword ? (
              <StatusPill tone="warning">{t('mustChange')}</StatusPill>
            ) : null}
            {member.lockedUntil && new Date(member.lockedUntil) > new Date() ? (
              <StatusPill tone="danger">{t('locked')}</StatusPill>
            ) : null}
          </div>
        ),
        csv: (member) => (member.isActive ? 'active' : 'inactive'),
      },
      {
        id: 'lastLogin',
        header: t('lastLogin'),
        hideOnMobile: true,
        cell: (member) =>
          member.lastLoginAt
            ? format.dateTime(new Date(member.lastLoginAt), {
                dateStyle: 'medium',
                timeStyle: 'short',
                timeZone: 'Asia/Dhaka',
              })
            : t('never'),
      },
      {
        id: 'actions',
        header: common('actions'),
        align: 'end',
        cell: (member) => (
          <div className="flex justify-end">
            <IconButton
              label={t('editNamed', { name: member.name })}
              icon={<PencilSimpleIcon aria-hidden weight="duotone" className="size-5" />}
              onClick={() => {
                setEditing(member);
              }}
            />
            <IconButton
              label={t('resetNamed', { name: member.name })}
              icon={<KeyIcon aria-hidden weight="duotone" className="size-5" />}
              onClick={() => {
                setPending({ kind: 'reset', member });
              }}
            />
            {member.id === user?.id ? null : (
              <IconButton
                label={
                  member.isActive
                    ? t('deactivateNamed', { name: member.name })
                    : t('activateNamed', { name: member.name })
                }
                icon={<PowerIcon aria-hidden weight="duotone" className="size-5" />}
                onClick={() => {
                  setPending({ kind: 'toggle', member });
                }}
                className={member.isActive ? 'hover:text-danger' : 'hover:text-primary'}
              />
            )}
          </div>
        ),
      },
    ],
    [t, roles, common, format, user?.id],
  );
  const member = pending?.member;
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
      {staff.isError ? (
        <QueryState query={staff}>{() => null}</QueryState>
      ) : (
        <DataTable
          caption={t('title')}
          columns={columns}
          rows={staff.data?.data ?? []}
          getRowId={(row) => row.id}
          isLoading={staff.isPending}
          pagination={{
            page,
            pageSize: PAGE_SIZE,
            total: staff.data?.meta.total ?? 0,
            onPageChange: setPage,
          }}
          search={{
            value: search,
            label: t('search'),
            onChange: (value) => {
              setSearch(value);
              setPage(1);
            },
          }}
          toolbar={
            <>
              <FilterSelect
                label={t('role')}
                value={role}
                allLabel={labels('all')}
                options={STAFF_ROLES.map((code) => ({ value: code, label: roles(code) }))}
                onChange={(value) => {
                  setRole(value);
                  setPage(1);
                }}
              />
              <FilterSelect
                label={t('status')}
                value={active}
                allLabel={labels('all')}
                options={[
                  { value: 'true', label: t('active') },
                  { value: 'false', label: t('inactive') },
                ]}
                onChange={(value) => {
                  setActive(value);
                  setPage(1);
                }}
              />
            </>
          }
          empty={<AdminEmptyState title={t('empty')} />}
        />
      )}
      {editing ? (
        <StaffSheet
          member={editing === 'new' ? null : editing}
          onClose={() => {
            setEditing(null);
          }}
          onCreated={setTemporary}
        />
      ) : null}
      <ConfirmDialog
        open={pending !== null}
        title={
          pending?.kind === 'reset'
            ? t('resetTitle')
            : member?.isActive
              ? t('deactivateTitle')
              : t('activateTitle')
        }
        body={
          pending?.kind === 'reset'
            ? t('resetBody', { name: member?.name ?? '' })
            : member?.isActive
              ? t('deactivateBody', { name: member.name })
              : t('activateBody', { name: member?.name ?? '' })
        }
        confirmLabel={
          pending?.kind === 'reset'
            ? t('reset')
            : member?.isActive
              ? t('deactivate')
              : t('activate')
        }
        tone={pending?.kind === 'toggle' && member?.isActive ? 'danger' : 'primary'}
        busy={toggle.isPending || reset.isPending}
        onConfirm={() => {
          if (!pending) return;
          if (pending.kind === 'reset') reset.mutate(pending.member);
          else toggle.mutate(pending.member);
        }}
        onClose={() => {
          setPending(null);
        }}
      />
      <ConfirmDialog
        open={temporary !== null}
        title={t('temporaryTitle')}
        body={t('temporaryBody', {
          name: temporary?.name ?? '',
          password: temporary?.password ?? '',
        })}
        confirmLabel={t('done')}
        onConfirm={() => {
          setTemporary(null);
        }}
        onClose={() => {
          setTemporary(null);
        }}
      />
    </>
  );
}
