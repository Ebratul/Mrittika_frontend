'use client';

import {
  CalendarBlankIcon,
  CaretLeftIcon,
  CaretRightIcon,
  ListIcon,
} from '@phosphor-icons/react/ssr';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { useId, useMemo, useState } from 'react';

import { AdminEmptyState } from '@/components/admin/admin-empty-state';
import { DataTable, type DataTableColumn } from '@/components/admin/data-table';
import { bookingHref } from '@/components/admin/orders/order-links';
import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { StatusPill } from '@/components/admin/status-pill';
import { IconButton } from '@/components/ui/icon-button';
import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { dhakaDay } from '@/lib/admin/dates';
import { BOOKING_STATUS_TONE } from '@/lib/admin/orders/tones';
import {
  type AdminBooking,
  BOOKING_STATUSES,
  type BookingCalendarDay,
  type BookingStatus,
} from '@/lib/admin/orders/types';
import { adminKeys } from '@/lib/admin/query-keys';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { cn } from '@/lib/cn';
import { formatDate, formatTaka, toPaisa } from '@/lib/format';

const PAGE_SIZE = 24;
const TAG: Record<Locale, string> = { bn: 'bn-BD', en: 'en-GB' };

function shiftMonth(month: string, by: number): string {
  const [year = 2026, value = 1] = month.split('-').map(Number);
  const date = new Date(Date.UTC(year, value - 1 + by, 1));
  return date.toISOString().slice(0, 7);
}

function MonthCalendar({ month, days }: { month: string; days: readonly BookingCalendarDay[] }) {
  const t = useTranslations('adminBookings');
  const locale = useLocale() as Locale;
  const [year = 2026, value = 1] = month.split('-').map(Number);
  const first = new Date(Date.UTC(year, value - 1, 1));
  const length = new Date(Date.UTC(year, value, 0)).getUTCDate();
  const lead = (first.getUTCDay() + 1) % 7;
  const byDate = new Map(days.map((day) => [day.date, day.bookings]));
  const weekday = new Intl.DateTimeFormat(TAG[locale], { weekday: 'short', timeZone: 'UTC' });
  const dayNumber = new Intl.NumberFormat(TAG[locale]);
  const today = dhakaDay();
  const names = Array.from({ length: 7 }, (_, index) =>
    weekday.format(new Date(Date.UTC(2026, 9, 24 + index))),
  );
  const cells = [
    ...Array.from({ length: lead }, () => null),
    ...Array.from({ length }, (_, index) => index + 1),
  ];

  return (
    <div className="overflow-x-auto rounded-md border border-line bg-surface">
      <div aria-label={t('calendar')} role="group" className="grid min-w-[42rem] grid-cols-7">
        <div className="contents">
          {names.map((name) => (
            <div
              key={name}
              aria-hidden
              className="border-b border-line bg-rice-100 px-2 py-1 text-xs font-semibold"
            >
              {name}
            </div>
          ))}
        </div>
        <div className="contents">
          {cells.map((day, index) => {
            if (day === null)
              return (
                <div
                  key={`lead-${String(index)}`}
                  className="min-h-24 border-b border-r border-line bg-rice-50"
                />
              );
            const date = `${month}-${String(day).padStart(2, '0')}`;
            const bookings = byDate.get(date) ?? [];
            return (
              <div
                key={date}
                className={cn(
                  'flex min-h-24 flex-col gap-1 border-b border-r border-line p-1',
                  date === today && 'bg-tint',
                )}
              >
                <span className="text-xs font-semibold tabular">{dayNumber.format(day)}</span>
                {bookings.map((booking) => (
                  <Link
                    key={booking.id}
                    href={bookingHref(booking.id)}
                    className="block truncate rounded-sm bg-rice-100 px-1 py-0.5 text-xs hover:bg-tint"
                  >
                    <span className="font-semibold">{booking.contactName}</span>{' '}
                    {t('guestsShort', { count: booking.guests })} · {t(`status.${booking.status}`)}
                  </Link>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function BookingsScreen() {
  const t = useTranslations('adminBookings');
  const locale = useLocale() as Locale;
  const statusId = useId();
  const monthId = useId();
  const [view, setView] = useState<'list' | 'calendar'>('list');
  const [status, setStatus] = useState<BookingStatus | ''>('');
  const [month, setMonth] = useState(() => dhakaDay().slice(0, 7));
  const [allMonths, setAllMonths] = useState(true);
  const [page, setPage] = useState(1);

  const params = useMemo(
    () => ({
      page,
      pageSize: PAGE_SIZE,
      ...(status ? { status } : {}),
      ...(allMonths ? {} : { month }),
    }),
    [page, status, month, allMonths],
  );
  const list = useQuery({
    queryKey: adminKeys.list('bookings', params),
    queryFn: async () =>
      unwrap(await adminApi.GET('/api/v1/admin/bookings', { params: { query: params } })),
    placeholderData: keepPreviousData,
    enabled: view === 'list',
  });
  const calendar = useQuery({
    queryKey: [...adminKeys.resource('bookings'), 'calendar', month],
    queryFn: async () =>
      unwrap(
        await adminApi.GET('/api/v1/admin/bookings/calendar', { params: { query: { month } } }),
      ),
    enabled: view === 'calendar',
  });

  const columns = useMemo<DataTableColumn<AdminBooking>[]>(
    () => [
      {
        id: 'ref',
        header: t('columns.ref'),
        cell: (booking) => (
          <Link
            href={bookingHref(booking.id)}
            className="font-semibold text-primary tabular underline-offset-2 hover:underline"
          >
            {booking.ref}
          </Link>
        ),
        csv: (booking) => booking.ref,
      },
      {
        id: 'contact',
        header: t('columns.contact'),
        cell: (booking) => booking.contactName,
        csv: (booking) => booking.contactName,
      },
      {
        id: 'eventDate',
        header: t('columns.eventDate'),
        cell: (booking) => (
          <span className="whitespace-nowrap">{formatDate(booking.eventDate, locale)}</span>
        ),
        csv: (booking) => booking.eventDate,
      },
      {
        id: 'eventType',
        header: t('columns.eventType'),
        hideOnMobile: true,
        cell: (booking) => t(`eventType.${booking.eventType}`),
        csv: (booking) => booking.eventType,
      },
      {
        id: 'guests',
        header: t('columns.guests'),
        align: 'end',
        hideOnMobile: true,
        cell: (booking) => booking.guests,
        csv: (booking) => booking.guests,
      },
      {
        id: 'status',
        header: t('columns.status'),
        cell: (booking) => (
          <StatusPill tone={BOOKING_STATUS_TONE[booking.status]}>
            {t(`status.${booking.status}`)}
          </StatusPill>
        ),
        csv: (booking) => booking.status,
      },
      {
        id: 'quoted',
        header: t('columns.quoted'),
        align: 'end',
        hideOnMobile: true,
        cell: (booking) =>
          booking.quotedAmount ? formatTaka(toPaisa(booking.quotedAmount), locale) : '—',
        csv: (booking) => booking.quotedAmount,
      },
    ],
    [t, locale],
  );

  const control =
    'min-h-11 rounded-sm border border-line-strong bg-surface px-3 text-sm text-ink focus-visible:border-primary';

  return (
    <>
      <PageHeader title={t('title')} description={t('intro')} />
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-wrap items-end gap-3">
            {view === 'list' ? (
              <div className="flex flex-col gap-1">
                <label htmlFor={statusId} className="text-xs font-semibold text-ink-muted">
                  {t('filterStatus')}
                </label>
                <select
                  id={statusId}
                  value={status}
                  onChange={(event) => {
                    setStatus(event.target.value as BookingStatus | '');
                    setPage(1);
                  }}
                  className={control}
                >
                  <option value="">{t('any')}</option>
                  {BOOKING_STATUSES.map((value) => (
                    <option key={value} value={value}>
                      {t(`status.${value}`)}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
            <div className="flex items-end gap-1">
              <IconButton
                label={t('previousMonth')}
                icon={<CaretLeftIcon aria-hidden className="size-5" />}
                onClick={() => {
                  setMonth((current) => shiftMonth(current, -1));
                  setAllMonths(false);
                  setPage(1);
                }}
                className="border border-line-strong"
              />
              <div className="flex flex-col gap-1">
                <label htmlFor={monthId} className="text-xs font-semibold text-ink-muted">
                  {t('month')}
                </label>
                <input
                  id={monthId}
                  type="month"
                  value={month}
                  onChange={(event) => {
                    if (event.target.value) {
                      setMonth(event.target.value);
                      setAllMonths(false);
                      setPage(1);
                    }
                  }}
                  className={control}
                />
              </div>
              <IconButton
                label={t('nextMonth')}
                icon={<CaretRightIcon aria-hidden className="size-5" />}
                onClick={() => {
                  setMonth((current) => shiftMonth(current, 1));
                  setAllMonths(false);
                  setPage(1);
                }}
                className="border border-line-strong"
              />
            </div>
            {view === 'list' && !allMonths ? (
              <button
                type="button"
                onClick={() => {
                  setAllMonths(true);
                  setPage(1);
                }}
                className="min-h-11 rounded-sm px-3 text-sm font-semibold text-primary hover:bg-tint"
              >
                {t('allMonths')}
              </button>
            ) : null}
          </div>
          <div role="group" aria-label={t('view')} className="flex gap-1">
            {(
              [
                ['list', ListIcon],
                ['calendar', CalendarBlankIcon],
              ] as const
            ).map(([key, Icon]) => (
              <button
                key={key}
                type="button"
                aria-pressed={view === key}
                onClick={() => {
                  setView(key);
                }}
                className={cn(
                  'inline-flex min-h-11 items-center gap-2 rounded-sm border px-3 text-sm font-semibold',
                  view === key
                    ? 'border-primary text-primary'
                    : 'border-line-strong text-ink hover:border-primary',
                )}
              >
                <Icon aria-hidden weight="duotone" className="size-5" />
                {t(`views.${key}`)}
              </button>
            ))}
          </div>
        </div>
        {view === 'calendar' ? (
          <QueryState query={calendar}>
            {(days) => <MonthCalendar month={month} days={days} />}
          </QueryState>
        ) : (
          <DataTable
            caption={t('title')}
            columns={columns}
            rows={list.data?.data ?? []}
            getRowId={(booking) => booking.id}
            isLoading={list.isPending}
            csvFilename="bookings.csv"
            pagination={{
              page,
              pageSize: PAGE_SIZE,
              total: list.data?.meta.total ?? 0,
              onPageChange: setPage,
            }}
            empty={<AdminEmptyState title={t('empty')} body={t('emptyBody')} />}
          />
        )}
      </div>
    </>
  );
}
