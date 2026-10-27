'use client';

import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';

import { QueryState } from '@/components/admin/query-state';
import type { Locale } from '@/i18n/routing';
import { adminKeys } from '@/lib/admin/query-keys';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { formatDateTime } from '@/lib/format';

import { Panel } from './panel';

/** Who changed the order and when, from the audit log (owner only). */
export function OrderAuditCard({ orderId }: { orderId: string }) {
  const t = useTranslations('adminOrders.audit');
  const locale = useLocale() as Locale;
  const query = { entity: 'Order', entityId: orderId, page: 1, pageSize: 24 };
  const audit = useQuery({
    queryKey: adminKeys.list('audit', query),
    queryFn: async () => unwrap(await adminApi.GET('/api/v1/admin/audit', { params: { query } })),
  });
  return (
    <Panel title={t('title')}>
      <QueryState query={audit}>
        {(page) =>
          page.data.length === 0 ? (
            <p className="text-ink-muted">{t('none')}</p>
          ) : (
            <ul className="flex flex-col divide-y divide-line text-sm">
              {page.data.map((entry) => (
                <li key={entry.id} className="flex flex-wrap gap-x-3 py-2">
                  <span className="font-semibold">{entry.action}</span>
                  <span>{entry.actor?.name ?? '—'}</span>
                  <span className="text-ink-muted">{formatDateTime(entry.createdAt, locale)}</span>
                </li>
              ))}
            </ul>
          )
        }
      </QueryState>
    </Panel>
  );
}
