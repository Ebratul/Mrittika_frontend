'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { useId, useMemo, useState } from 'react';

import { AdminEmptyState } from '@/components/admin/admin-empty-state';
import { DataTable, type DataTableColumn } from '@/components/admin/data-table';
import { customerHref } from '@/components/admin/orders/order-links';
import { PageHeader } from '@/components/admin/page-header';
import { StatusPill } from '@/components/admin/status-pill';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import type { AdminCustomerRow } from '@/lib/admin/orders/types';
import { adminKeys } from '@/lib/admin/query-keys';
import { useDebounced } from '@/lib/admin/use-debounced';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { formatDate } from '@/lib/format';

const PAGE_SIZE = 24;

export function CustomersScreen() {
  const t = useTranslations('adminCustomers');
  const locale = useLocale() as Locale;
  const blockedId = useId();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [blocked, setBlocked] = useState<'' | 'true' | 'false'>('');
  const q = useDebounced(search.trim());
  const params = useMemo(
    () => ({
      page,
      pageSize: PAGE_SIZE,
      ...(q ? { q } : {}),
      ...(blocked ? { isBlocked: blocked } : {}),
    }),
    [page, q, blocked],
  );
  const customers = useQuery({
    queryKey: adminKeys.list('customers', params),
    queryFn: async () =>
      unwrap(await adminApi.GET('/api/v1/admin/customers', { params: { query: params } })),
    placeholderData: keepPreviousData,
  });

  const columns = useMemo<DataTableColumn<AdminCustomerRow>[]>(
    () => [
      {
        id: 'name',
        header: t('columns.name'),
        cell: (customer) => (
          <Link
            href={customerHref(customer.id)}
            className="font-semibold text-primary underline-offset-2 hover:underline"
          >
            {customer.name ?? t('unnamed')}
          </Link>
        ),
        csv: (customer) => customer.name,
      },
      {
        id: 'phone',
        header: t('columns.phone'),
        cell: (customer) => <span className="tabular">{customer.phone}</span>,
        csv: (customer) => customer.phone,
      },
      {
        id: 'email',
        header: t('columns.email'),
        hideOnMobile: true,
        cell: (customer) => customer.email ?? '—',
        csv: (customer) => customer.email,
      },
      {
        id: 'since',
        header: t('columns.since'),
        hideOnMobile: true,
        cell: (customer) => formatDate(customer.createdAt, locale),
        csv: (customer) => customer.createdAt,
      },
      {
        id: 'status',
        header: t('columns.status'),
        cell: (customer) =>
          customer.isBlocked ? (
            <StatusPill tone="danger">{t('blocked')}</StatusPill>
          ) : (
            <StatusPill tone="success">{t('active')}</StatusPill>
          ),
        csv: (customer) => (customer.isBlocked ? 'blocked' : 'active'),
      },
    ],
    [t, locale],
  );

  return (
    <>
      <PageHeader title={t('title')} description={t('intro')} />
      <DataTable
        caption={t('title')}
        columns={columns}
        rows={customers.data?.data ?? []}
        getRowId={(customer) => customer.id}
        isLoading={customers.isPending}
        search={{
          value: search,
          label: t('search'),
          onChange: (value) => {
            setSearch(value);
            setPage(1);
          },
        }}
        toolbar={
          <div className="flex flex-col gap-1">
            <label htmlFor={blockedId} className="sr-only">
              {t('filterStatus')}
            </label>
            <select
              id={blockedId}
              value={blocked}
              onChange={(event) => {
                setBlocked(event.target.value as '' | 'true' | 'false');
                setPage(1);
              }}
              className="min-h-11 rounded-sm border border-line-strong bg-surface px-3 text-sm text-ink focus-visible:border-primary"
            >
              <option value="">{t('everyone')}</option>
              <option value="false">{t('active')}</option>
              <option value="true">{t('blocked')}</option>
            </select>
          </div>
        }
        csvFilename="customers.csv"
        pagination={{
          page,
          pageSize: PAGE_SIZE,
          total: customers.data?.meta.total ?? 0,
          onPageChange: setPage,
        }}
        empty={<AdminEmptyState title={t('empty')} />}
      />
    </>
  );
}
