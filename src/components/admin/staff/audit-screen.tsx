'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useFormatter, useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

import { filterClasses, FilterSelect, RangeFilter } from '@/components/admin/accounts/range-filter';
import { AdminEmptyState } from '@/components/admin/admin-empty-state';
import { DataTable, type DataTableColumn } from '@/components/admin/data-table';
import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import type { AuditEntry } from '@/lib/admin/accounts/types';
import { shiftDay } from '@/lib/admin/dates';
import { adminKeys } from '@/lib/admin/query-keys';
import { useDebounced } from '@/lib/admin/use-debounced';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';

const PAGE_SIZE = 24;

/** Start of a Dhaka day as an instant, for the API's date-time filters. */
const dhakaStart = (day: string) => new Date(`${day}T00:00:00+06:00`).toISOString();

function Change({ entry }: { entry: AuditEntry }) {
  const t = useTranslations('adminAudit');
  if (entry.before == null && entry.after == null) return <span className="text-ink-muted">—</span>;
  return (
    <details className="max-w-md">
      <summary className="min-h-11 cursor-pointer content-center font-semibold text-primary">
        {t('showChange')}
      </summary>
      <div className="grid gap-2 py-2 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold text-ink-muted">{t('before')}</p>
          <pre className="max-h-60 overflow-auto rounded-sm bg-rice-100 p-2 text-xs whitespace-pre-wrap">
            {JSON.stringify(entry.before, null, 2)}
          </pre>
        </div>
        <div>
          <p className="text-xs font-semibold text-ink-muted">{t('after')}</p>
          <pre className="max-h-60 overflow-auto rounded-sm bg-rice-100 p-2 text-xs whitespace-pre-wrap">
            {JSON.stringify(entry.after, null, 2)}
          </pre>
        </div>
      </div>
    </details>
  );
}

export function AuditScreen() {
  const t = useTranslations('adminAudit');
  const labels = useTranslations('adminAccounts');
  const format = useFormatter();
  const [page, setPage] = useState(1);
  const [range, setRange] = useState({ from: '', to: '' });
  const [actorId, setActorId] = useState('');
  const [entity, setEntity] = useState('');
  const [action, setAction] = useState('');
  const entityFilter = useDebounced(entity.trim());
  const actionFilter = useDebounced(action.trim());
  const staff = useQuery({
    queryKey: adminKeys.list('staff', { pageSize: 50 }),
    queryFn: async () =>
      unwrap(await adminApi.GET('/api/v1/admin/staff', { params: { query: { pageSize: 50 } } })),
    staleTime: 5 * 60_000,
  });
  const params = useMemo(
    () => ({
      page,
      pageSize: PAGE_SIZE,
      ...(actorId ? { actorId } : {}),
      ...(entityFilter ? { entity: entityFilter } : {}),
      ...(actionFilter ? { action: actionFilter } : {}),
      ...(range.from ? { from: dhakaStart(range.from) } : {}),
      ...(range.to ? { to: dhakaStart(shiftDay(range.to, 1)) } : {}),
    }),
    [page, actorId, entityFilter, actionFilter, range],
  );
  const audit = useQuery({
    queryKey: adminKeys.list('audit', params),
    queryFn: async () =>
      unwrap(await adminApi.GET('/api/v1/admin/audit', { params: { query: params } })),
    placeholderData: keepPreviousData,
  });
  const columns = useMemo<DataTableColumn<AuditEntry>[]>(
    () => [
      {
        id: 'when',
        header: t('when'),
        cell: (entry) => (
          <span className="whitespace-nowrap tabular">
            {format.dateTime(new Date(entry.createdAt), {
              dateStyle: 'medium',
              timeStyle: 'short',
              timeZone: 'Asia/Dhaka',
            })}
          </span>
        ),
        csv: (entry) => entry.createdAt,
      },
      {
        id: 'actor',
        header: t('actor'),
        cell: (entry) => entry.actor?.name ?? '—',
        csv: (entry) => entry.actor?.email,
      },
      {
        id: 'action',
        header: t('action'),
        cell: (entry) => <code className="text-sm">{entry.action}</code>,
        csv: (entry) => entry.action,
      },
      {
        id: 'entity',
        header: t('entity'),
        hideOnMobile: true,
        cell: (entry) => (
          <span className="flex flex-col">
            <span>{entry.entity}</span>
            <span className="text-xs break-all text-ink-muted">{entry.entityId}</span>
          </span>
        ),
        csv: (entry) => `${entry.entity} ${entry.entityId}`,
      },
      {
        id: 'ip',
        header: t('ip'),
        hideOnMobile: true,
        cell: (entry) => entry.ip ?? '—',
        csv: (entry) => entry.ip,
      },
      { id: 'change', header: t('change'), cell: (entry) => <Change entry={entry} /> },
    ],
    [t, format],
  );
  return (
    <>
      <PageHeader title={t('title')} description={t('intro')} />
      {audit.isError ? (
        <QueryState query={audit}>{() => null}</QueryState>
      ) : (
        <DataTable
          caption={t('title')}
          columns={columns}
          rows={audit.data?.data ?? []}
          getRowId={(entry) => entry.id}
          isLoading={audit.isPending}
          pagination={{
            page,
            pageSize: PAGE_SIZE,
            total: audit.data?.meta.total ?? 0,
            onPageChange: setPage,
          }}
          toolbar={
            <>
              <FilterSelect
                label={t('actor')}
                value={actorId}
                allLabel={labels('all')}
                options={(staff.data?.data ?? []).map((member) => ({
                  value: member.id,
                  label: member.name,
                }))}
                onChange={(value) => {
                  setActorId(value);
                  setPage(1);
                }}
              />
              <label className="flex flex-col gap-1 text-sm font-semibold">
                {t('entity')}
                <input
                  value={entity}
                  placeholder={t('entityExample')}
                  onChange={(event) => {
                    setEntity(event.target.value);
                    setPage(1);
                  }}
                  className={filterClasses}
                />
              </label>
              <label className="flex flex-col gap-1 text-sm font-semibold">
                {t('action')}
                <input
                  value={action}
                  placeholder={t('actionExample')}
                  onChange={(event) => {
                    setAction(event.target.value);
                    setPage(1);
                  }}
                  className={filterClasses}
                />
              </label>
              <RangeFilter
                from={range.from}
                to={range.to}
                onChange={(next) => {
                  setRange(next);
                  setPage(1);
                }}
              />
            </>
          }
          csvFilename="audit.csv"
          empty={<AdminEmptyState title={t('empty')} />}
        />
      )}
    </>
  );
}
