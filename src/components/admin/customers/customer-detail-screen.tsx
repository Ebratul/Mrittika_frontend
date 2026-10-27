'use client';

import { PhoneIcon, WhatsappLogoIcon } from '@phosphor-icons/react/ssr';
import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';

import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { orderHref } from '@/components/admin/orders/order-links';
import { Fact, Panel } from '@/components/admin/orders/panel';
import { ReasonDialog } from '@/components/admin/orders/reason-dialog';
import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { StatusPill } from '@/components/admin/status-pill';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { ORDER_STATUS_TONE } from '@/lib/admin/orders/tones';
import type { AdminCustomer } from '@/lib/admin/orders/types';
import { adminKeys } from '@/lib/admin/query-keys';
import { useStaffSession } from '@/lib/admin/staff-session';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { formatDate, formatDateTime, formatTaka, toPaisa } from '@/lib/format';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function ProfileForm({ customer }: { customer: AdminCustomer }) {
  const t = useTranslations('adminCustomers');
  const common = useTranslations('adminCommon');
  const [name, setName] = useState(customer.name ?? '');
  const [email, setEmail] = useState(customer.email ?? '');
  const [notes, setNotes] = useState(customer.notes ?? '');
  const [shown, setShown] = useState(false);
  const emailError =
    email.trim() && !EMAIL.test(email.trim()) ? common('form.invalidEmail') : undefined;
  const save = useAdminMutation({
    mutationFn: async (body: { name: string | null; email: string | null; notes: string | null }) =>
      unwrap(
        await adminApi.PATCH('/api/v1/admin/customers/{id}', {
          params: { path: { id: customer.id } },
          body,
        }),
      ),
    successMessage: common('saved'),
    invalidate: [adminKeys.resource('customers')],
  });
  return (
    <Panel title={t('profile')}>
      <form
        noValidate
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setShown(true);
          if (emailError) return;
          save.mutate({
            name: name.trim() || null,
            email: email.trim() || null,
            notes: notes.trim() || null,
          });
        }}
      >
        <Input
          label={t('columns.name')}
          value={name}
          maxLength={100}
          onChange={(event) => {
            setName(event.target.value);
          }}
        />
        <Input
          label={t('columns.email')}
          type="email"
          value={email}
          error={shown ? emailError : undefined}
          onChange={(event) => {
            setEmail(event.target.value);
          }}
        />
        <Textarea
          label={t('notes')}
          hint={t('notesHint')}
          value={notes}
          maxLength={2000}
          onChange={(event) => {
            setNotes(event.target.value);
          }}
        />
        <Button type="submit" disabled={save.isPending} className="self-end">
          {common('save')}
        </Button>
      </form>
    </Panel>
  );
}

function CustomerOrders({ phone }: { phone: string }) {
  const t = useTranslations('adminCustomers');
  const status = useTranslations('adminCommon.orderStatus');
  const locale = useLocale() as Locale;
  const query = { q: phone, page: 1, pageSize: 50, dateField: 'createdAt' as const };
  const orders = useQuery({
    queryKey: adminKeys.list('orders', query),
    queryFn: async () => unwrap(await adminApi.GET('/api/v1/admin/orders', { params: { query } })),
  });
  return (
    <QueryState query={orders}>
      {(page) => {
        const rows = page.data.filter((order) => order.contactPhone === phone);
        const kept = rows.filter((order) => order.status !== 'CANCELLED');
        const lifetime = kept
          .filter((order) => order.status === 'DELIVERED')
          .reduce((sum, order) => sum + toPaisa(order.total), 0);
        const due = kept.reduce((sum, order) => sum + Math.max(0, toPaisa(order.due)), 0);
        return (
          <>
            <dl className="mb-4 grid grid-cols-3 gap-3">
              {(
                [
                  ['orders', String(rows.length)],
                  ['lifetime', formatTaka(lifetime, locale)],
                  ['due', formatTaka(due, locale)],
                ] as const
              ).map(([key, value]) => (
                <div key={key} className="rounded-sm border border-line bg-rice-50 p-3">
                  <dt className="text-xs text-ink-muted">{t(`stats.${key}`)}</dt>
                  <dd className="text-lg font-semibold tabular">{value}</dd>
                </div>
              ))}
            </dl>
            {page.meta.total > page.data.length ? (
              <p className="mb-2 text-xs text-ink-muted">
                {t('ordersCapped', { count: page.data.length })}
              </p>
            ) : null}
            {rows.length === 0 ? (
              <p className="text-ink-muted">{t('noOrders')}</p>
            ) : (
              <ul className="flex flex-col divide-y divide-line">
                {rows.map((order) => (
                  <li
                    key={order.id}
                    className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2 text-sm"
                  >
                    <Link
                      href={orderHref(order.id)}
                      className="font-semibold text-primary tabular underline-offset-2 hover:underline"
                    >
                      {order.orderNo}
                    </Link>
                    <span className="text-ink-muted">
                      {formatDateTime(order.createdAt, locale)}
                    </span>
                    <StatusPill tone={ORDER_STATUS_TONE[order.status]}>
                      {status(order.status)}
                    </StatusPill>
                    <span className="ml-auto tabular">
                      {formatTaka(toPaisa(order.total), locale)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </>
        );
      }}
    </QueryState>
  );
}

function CustomerDetail({ customer }: { customer: AdminCustomer }) {
  const t = useTranslations('adminCustomers');
  const locale = useLocale() as Locale;
  const { can } = useStaffSession();
  const [blocking, setBlocking] = useState(false);
  const [unblocking, setUnblocking] = useState(false);
  const block = useAdminMutation({
    mutationFn: async (reason: string) =>
      unwrap(
        await adminApi.POST('/api/v1/admin/customers/{id}/block', {
          params: { path: { id: customer.id } },
          body: { reason },
        }),
      ),
    successMessage: t('blockedDone'),
    invalidate: [adminKeys.resource('customers')],
    onSuccess: () => {
      setBlocking(false);
    },
  });
  const unblock = useAdminMutation({
    mutationFn: async () =>
      unwrap(
        await adminApi.POST('/api/v1/admin/customers/{id}/unblock', {
          params: { path: { id: customer.id } },
        }),
      ),
    successMessage: t('unblockedDone'),
    invalidate: [adminKeys.resource('customers')],
    onSuccess: () => {
      setUnblocking(false);
    },
  });
  const whatsapp = `https://wa.me/88${customer.phone}`;

  return (
    <>
      <PageHeader
        title={customer.name ?? customer.phone}
        description={t('since', { date: formatDate(customer.createdAt, locale) })}
        actions={
          can('customers:write') ? (
            customer.isBlocked ? (
              <Button
                variant="secondary"
                onClick={() => {
                  setUnblocking(true);
                }}
              >
                {t('unblock')}
              </Button>
            ) : (
              <Button
                variant="danger"
                onClick={() => {
                  setBlocking(true);
                }}
              >
                {t('block')}
              </Button>
            )
          ) : null
        }
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="flex flex-col gap-4">
          <Panel
            title={t('contact')}
            actions={
              customer.isBlocked ? (
                <StatusPill tone="danger">{t('blocked')}</StatusPill>
              ) : (
                <StatusPill tone="success">{t('active')}</StatusPill>
              )
            }
          >
            <dl className="flex flex-col gap-2">
              <Fact label={t('columns.phone')}>
                <span className="flex flex-wrap gap-3">
                  <a
                    href={`tel:${customer.phone}`}
                    className="inline-flex min-h-11 items-center gap-1 tabular text-primary underline-offset-2 hover:underline"
                  >
                    <PhoneIcon aria-hidden weight="duotone" className="size-5" />
                    {customer.phone}
                  </a>
                  <a
                    href={whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1 text-primary underline-offset-2 hover:underline"
                  >
                    <WhatsappLogoIcon aria-hidden weight="duotone" className="size-5" />
                    {t('whatsapp')}
                  </a>
                </span>
              </Fact>
              <Fact label={t('columns.email')}>{customer.email ?? '—'}</Fact>
              <Fact label={t('lastLogin')}>
                {customer.lastLoginAt ? formatDateTime(customer.lastLoginAt, locale) : '—'}
              </Fact>
              <Fact label={t('orderCount')}>{customer.orderCount}</Fact>
            </dl>
          </Panel>
          {can('orders:read') ? (
            <Panel title={t('orders')}>
              <CustomerOrders phone={customer.phone} />
            </Panel>
          ) : null}
        </div>
        <div className="flex flex-col gap-4">
          {can('customers:write') ? (
            <ProfileForm
              key={`${customer.name ?? ''}-${customer.notes ?? ''}`}
              customer={customer}
            />
          ) : customer.notes ? (
            <Panel title={t('notes')}>
              <p className="whitespace-pre-line">{customer.notes}</p>
            </Panel>
          ) : null}
          <Panel title={t('addresses')}>
            {customer.addresses.length === 0 ? (
              <p className="text-ink-muted">{t('noAddresses')}</p>
            ) : (
              <ul className="flex flex-col gap-2 text-sm">
                {customer.addresses.map((address) => (
                  <li key={address.id} className="rounded-sm border border-line p-2">
                    {address.label ? <p className="font-semibold">{address.label}</p> : null}
                    <p>{address.addressLine}</p>
                    {address.landmark ? <p className="text-ink-muted">{address.landmark}</p> : null}
                    <p className="text-ink-muted">
                      {locale === 'en' && address.zone.nameEn
                        ? address.zone.nameEn
                        : address.zone.nameBn}
                      {address.isDefault ? ` · ${t('default')}` : ''}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
      <ReasonDialog
        open={blocking}
        title={t('blockTitle')}
        body={t('blockBody')}
        confirmLabel={t('block')}
        busy={block.isPending}
        onConfirm={(reason) => {
          block.mutate(reason);
        }}
        onClose={() => {
          setBlocking(false);
        }}
      />
      <ConfirmDialog
        open={unblocking}
        title={t('unblockTitle')}
        body={t('unblockBody')}
        confirmLabel={t('unblock')}
        busy={unblock.isPending}
        onConfirm={() => {
          unblock.mutate();
        }}
        onClose={() => {
          setUnblocking(false);
        }}
      />
    </>
  );
}

export function CustomerDetailScreen({ id }: { id: string }) {
  const customer = useQuery({
    queryKey: adminKeys.detail('customers', id),
    queryFn: async () =>
      unwrap(await adminApi.GET('/api/v1/admin/customers/{id}', { params: { path: { id } } })),
  });
  return <QueryState query={customer}>{(data) => <CustomerDetail customer={data} />}</QueryState>;
}
