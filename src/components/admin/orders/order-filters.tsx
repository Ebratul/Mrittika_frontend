'use client';

import { MagnifyingGlassIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { type ReactNode, useId } from 'react';

import { Button } from '@/components/ui/button';
import {
  ORDER_SOURCES,
  type OrderListQuery,
  type OrderSource,
  PAYMENT_STATUSES,
  type PaymentStatus,
} from '@/lib/admin/orders/types';
import { useRiders, useZones } from '@/lib/admin/orders/use-zones';
import { useStaffSession } from '@/lib/admin/staff-session';

export type DateField = NonNullable<OrderListQuery['dateField']>;

export interface OrderFilterValues {
  search: string;
  dateField: DateField;
  from: string;
  to: string;
  zoneId: string;
  riderId: string;
  paymentStatus: PaymentStatus | '';
  source: OrderSource | '';
}

export const EMPTY_FILTERS: OrderFilterValues = {
  search: '',
  dateField: 'scheduledAt',
  from: '',
  to: '',
  zoneId: '',
  riderId: '',
  paymentStatus: '',
  source: '',
};

/** The filters as API query parameters; blanks are left out. */
export function filterQuery(values: OrderFilterValues, q: string) {
  return {
    dateField: values.dateField,
    ...(values.from ? { from: values.from } : {}),
    ...(values.to ? { to: values.to } : {}),
    ...(values.zoneId ? { zoneId: values.zoneId } : {}),
    ...(values.riderId ? { riderId: values.riderId } : {}),
    ...(values.paymentStatus ? { paymentStatus: values.paymentStatus } : {}),
    ...(values.source ? { source: values.source } : {}),
    ...(q ? { q } : {}),
  };
}

const control =
  'min-h-11 w-full rounded-sm border border-line-strong bg-surface px-3 text-sm text-ink focus-visible:border-primary';

function Labelled({ label, children }: { label: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div className="flex min-w-36 flex-1 flex-col gap-1 sm:flex-none">
      <label htmlFor={id} className="text-xs font-semibold text-ink-muted">
        {label}
      </label>
      {children(id)}
    </div>
  );
}

export function OrderFilters({
  values,
  onChange,
}: {
  values: OrderFilterValues;
  onChange: (values: OrderFilterValues) => void;
}) {
  const t = useTranslations('adminOrders.filters');
  const labels = useTranslations('adminOrders');
  const { can } = useStaffSession();
  const zones = useZones();
  const riders = useRiders(can('riders:write'));
  const set = <K extends keyof OrderFilterValues>(key: K, value: OrderFilterValues[K]) => {
    onChange({ ...values, [key]: value });
  };
  const dirty = JSON.stringify(values) !== JSON.stringify(EMPTY_FILTERS);

  return (
    <div className="flex flex-wrap items-end gap-3 rounded-md border border-line bg-surface p-3">
      <Labelled label={t('search')}>
        {(id) => (
          <div className="relative sm:w-64">
            <MagnifyingGlassIcon
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-ink-muted"
            />
            <input
              id={id}
              type="search"
              value={values.search}
              placeholder={t('searchHint')}
              onChange={(event) => {
                set('search', event.target.value);
              }}
              className={`${control} pl-10`}
            />
          </div>
        )}
      </Labelled>
      <Labelled label={t('dateField')}>
        {(id) => (
          <select
            id={id}
            value={values.dateField}
            onChange={(event) => {
              set('dateField', event.target.value as DateField);
            }}
            className={control}
          >
            <option value="scheduledAt">{t('scheduledAt')}</option>
            <option value="createdAt">{t('createdAt')}</option>
            <option value="deliveredAt">{t('deliveredAt')}</option>
          </select>
        )}
      </Labelled>
      <Labelled label={t('from')}>
        {(id) => (
          <input
            id={id}
            type="date"
            value={values.from}
            max={values.to || undefined}
            onChange={(event) => {
              set('from', event.target.value);
            }}
            className={control}
          />
        )}
      </Labelled>
      <Labelled label={t('to')}>
        {(id) => (
          <input
            id={id}
            type="date"
            value={values.to}
            min={values.from || undefined}
            onChange={(event) => {
              set('to', event.target.value);
            }}
            className={control}
          />
        )}
      </Labelled>
      <Labelled label={t('zone')}>
        {(id) => (
          <select
            id={id}
            value={values.zoneId}
            onChange={(event) => {
              set('zoneId', event.target.value);
            }}
            className={control}
          >
            <option value="">{t('any')}</option>
            {(zones.data ?? []).map((zone) => (
              <option key={zone.id} value={zone.id}>
                {zone.name}
              </option>
            ))}
          </select>
        )}
      </Labelled>
      {can('riders:write') ? (
        <Labelled label={t('rider')}>
          {(id) => (
            <select
              id={id}
              value={values.riderId}
              onChange={(event) => {
                set('riderId', event.target.value);
              }}
              className={control}
            >
              <option value="">{t('any')}</option>
              {(riders.data ?? []).map((rider) => (
                <option key={rider.id} value={rider.id}>
                  {rider.name}
                </option>
              ))}
            </select>
          )}
        </Labelled>
      ) : null}
      <Labelled label={t('payment')}>
        {(id) => (
          <select
            id={id}
            value={values.paymentStatus}
            onChange={(event) => {
              set('paymentStatus', event.target.value as PaymentStatus | '');
            }}
            className={control}
          >
            <option value="">{t('any')}</option>
            {PAYMENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {labels(`paymentStatus.${status}`)}
              </option>
            ))}
          </select>
        )}
      </Labelled>
      <Labelled label={t('source')}>
        {(id) => (
          <select
            id={id}
            value={values.source}
            onChange={(event) => {
              set('source', event.target.value as OrderSource | '');
            }}
            className={control}
          >
            <option value="">{t('any')}</option>
            {ORDER_SOURCES.map((source) => (
              <option key={source} value={source}>
                {labels(`source.${source}`)}
              </option>
            ))}
          </select>
        )}
      </Labelled>
      {dirty ? (
        <Button
          variant="ghost"
          onClick={() => {
            onChange(EMPTY_FILTERS);
          }}
        >
          {t('clear')}
        </Button>
      ) : null}
    </div>
  );
}
