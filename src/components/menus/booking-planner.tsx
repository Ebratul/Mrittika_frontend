'use client';

import { CalendarCheckIcon, CheckCircleIcon, WhatsappLogoIcon } from '@phosphor-icons/react/ssr';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { type SyntheticEvent, useId, useState } from 'react';

import { Button, buttonClasses } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { Locale } from '@/i18n/routing';
import { browserApi } from '@/lib/api/browser';
import { ApiError, unwrap } from '@/lib/api/errors';
import type { paths } from '@/lib/api/schema';
import { useHydrated } from '@/lib/cart';
import { cn } from '@/lib/cn';
import { whatsappHref } from '@/lib/contact';
import { formatDateTime, formatTaka, toPaisa } from '@/lib/format';
import { normalizeBdPhone } from '@/lib/phone';

import { earliestEvent, fromDhakaLocal, latestEvent, readRules } from './lead-time';

const EVENT_TYPES = [
  'WEDDING',
  'AKIKA',
  'GAYE_HOLUD',
  'MILAD',
  'CORPORATE',
  'FAMILY',
  'OTHER',
] as const;
type EventType = (typeof EVENT_TYPES)[number];
type BookingRequest =
  paths['/api/v1/bookings']['post']['requestBody']['content']['application/json'];
type Field = 'name' | 'phone' | 'eventType' | 'eventDate' | 'guests' | 'venue' | 'notes';

export interface PlannerTier {
  id: string;
  name: string;
  perHeadPrice: string;
  minGuests: number;
}

interface FormState {
  tierId: string;
  guests: string;
  name: string;
  phone: string;
  eventType: EventType | '';
  eventDate: string;
  venue: string;
  notes: string;
}

const SERVER_FIELDS: Record<string, Field> = {
  'contact.name': 'name',
  'contact.phone': 'phone',
  eventType: 'eventType',
  eventDate: 'eventDate',
  guests: 'guests',
  venue: 'venue',
  notes: 'notes',
};

/** The guest count and tier drive a live estimate; the same choices go out with the booking request. */
export function BookingPlanner({
  tiers,
  whatsapp,
}: {
  tiers: readonly PlannerTier[];
  whatsapp: string | null;
}) {
  const t = useTranslations('booking');
  const pm = useTranslations('programMenu');
  const locale = useLocale() as Locale;
  const radioName = useId();
  const [form, setForm] = useState<FormState>({
    tierId: tiers[1]?.id ?? tiers[0]?.id ?? '',
    guests: String(tiers[1]?.minGuests ?? tiers[0]?.minGuests ?? 50),
    name: '',
    phone: '',
    eventType: '',
    eventDate: '',
    venue: '',
    notes: '',
  });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const settings = useQuery({
    queryKey: ['site-settings'],
    staleTime: 5 * 60_000,
    queryFn: async ({ signal }) =>
      unwrap(await browserApi.GET('/api/v1/site-settings', { signal })),
  });
  const rules = readRules(settings.data);
  // Read from the clock only after hydration, so the server's HTML matches; the API checks again anyway.
  const hydrated = useHydrated();
  const minDate = hydrated ? earliestEvent(new Date(), rules) : undefined;
  const maxDate = hydrated ? latestEvent(new Date()) : undefined;

  const tier = tiers.find((option) => option.id === form.tierId) ?? null;
  const guests = /^\d{1,5}$/.test(form.guests) ? Number(form.guests) : null;
  const tooFew = tier !== null && guests !== null && guests < tier.minGuests;
  const estimatePaisa = tier && guests && !tooFew ? toPaisa(tier.perHeadPrice) * guests : null;

  const booking = useMutation({
    mutationFn: async (body: BookingRequest) =>
      unwrap(await browserApi.POST('/api/v1/bookings', { body })),
  });

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function validate(): { phone: string } | null {
    const next: Partial<Record<Field, string>> = {};
    if (!form.name.trim()) next.name = t('errors.required');
    const phone = normalizeBdPhone(form.phone);
    if (!phone) next.phone = t('errors.phone');
    if (!form.eventType) next.eventType = t('errors.required');
    if (!form.eventDate) next.eventDate = t('errors.required');
    else if (minDate && form.eventDate < minDate)
      next.eventDate = t('errors.leadTime', {
        date: formatDateTime(fromDhakaLocal(minDate), locale),
      });
    if (guests === null || guests < 1) next.guests = t('errors.required');
    else if (tooFew) next.guests = pm('guestsTooFew', { count: tier.minGuests });
    if (!form.venue.trim()) next.venue = t('errors.required');
    setErrors(next);
    return Object.keys(next).length === 0 && phone ? { phone } : null;
  }

  function onSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    const valid = validate();
    if (!valid || !form.eventType || guests === null) return;
    booking.mutate(
      {
        contact: { name: form.name.trim(), phone: valid.phone },
        eventType: form.eventType,
        eventDate: fromDhakaLocal(form.eventDate),
        guests,
        venue: form.venue.trim(),
        notes: form.notes.trim() || null,
        locale,
        ...(tier ? { programMenuId: tier.id } : {}),
      },
      {
        onError: (error) => {
          if (!(error instanceof ApiError)) {
            setFormError(t('errors.generic'));
            return;
          }
          // UNPROCESSABLE (guests under the tier's minimum, a year too far, a tier withdrawn) names its fields
          // the same way validation does, so both are shown at the field.
          if (
            (error.code === 'VALIDATION_FAILED' || error.code === 'UNPROCESSABLE') &&
            Array.isArray(error.details)
          ) {
            const paths = (error.details as { path?: string }[]).map((issue) => issue.path ?? '');
            const next: Partial<Record<Field, string>> = {};
            for (const path of paths) {
              const field = Object.hasOwn(SERVER_FIELDS, path) ? SERVER_FIELDS[path] : undefined;
              if (field) next[field] = field === 'phone' ? t('errors.phone') : t('errors.invalid');
            }
            setErrors(next);
            setFormError(
              paths.includes('programMenuId') ? t('errors.menuChanged') : t('errors.fieldsInvalid'),
            );
          } else if (error.code === 'LEAD_TIME') {
            const earliest = (error.details as { earliest?: string } | null)?.earliest;
            setErrors({
              eventDate: earliest
                ? t('errors.leadTime', { date: formatDateTime(earliest, locale) })
                : t('errors.invalid'),
            });
          } else if (error.status === 429) {
            setFormError(t('errors.tooMany'));
          } else {
            setFormError(
              error.requestId
                ? `${t('errors.generic')} (${t('reference', { id: error.requestId })})`
                : t('errors.generic'),
            );
          }
        },
      },
    );
  }

  if (booking.isSuccess) {
    const { ref, estimate } = booking.data;
    const wa = whatsapp
      ? `${whatsappHref(whatsapp)}?text=${encodeURIComponent(t('whatsappText', { ref }))}`
      : null;
    return (
      <section
        aria-live="polite"
        className="flex flex-col items-start gap-4 rounded-md border border-leaf-200 bg-leaf-50 p-6"
      >
        <CheckCircleIcon aria-hidden weight="duotone" className="size-12 text-success" />
        <h2 className="text-2xl font-semibold">{t('doneTitle')}</h2>
        <p>{t('doneBody')}</p>
        <p className="rounded-md bg-surface px-4 py-2 font-display text-3xl font-semibold tracking-wider tabular">
          {ref}
        </p>
        {estimate ? <p>{t('estimate', { total: formatTaka(toPaisa(estimate), locale) })}</p> : null}
        <div className="flex flex-wrap gap-3">
          {wa ? (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses('primary', 'lg', 'gap-2 bg-leaf-700 hover:bg-leaf-800')}
            >
              <WhatsappLogoIcon aria-hidden weight="duotone" className="size-5" />
              {t('whatsapp')}
            </a>
          ) : null}
          <Button
            variant="secondary"
            size="lg"
            onClick={() => {
              booking.reset();
            }}
          >
            {t('another')}
          </Button>
        </div>
      </section>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="flex flex-col gap-5">
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">{t('tier')}</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {tiers.map((option) => {
              const on = option.id === form.tierId;
              return (
                <label
                  key={option.id}
                  className={cn(
                    'flex min-h-11 cursor-pointer flex-col rounded-md border px-4 py-3 transition-colors duration-200 ease-calm has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-focus',
                    on ? 'border-primary bg-tint' : 'border-line-strong bg-surface hover:bg-tint',
                  )}
                >
                  <input
                    type="radio"
                    name={radioName}
                    value={option.id}
                    checked={on}
                    onChange={() => {
                      set('tierId', option.id);
                    }}
                    className="sr-only"
                  />
                  <span className="font-semibold">{option.name}</span>
                  <span className="text-sm text-ink-muted tabular">
                    {pm('perHead', { price: formatTaka(toPaisa(option.perHeadPrice), locale) })}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label={pm('guests')}
            inputMode="numeric"
            value={form.guests}
            error={errors.guests}
            hint={tier ? pm('minGuests', { count: tier.minGuests }) : undefined}
            onChange={(event) => {
              set('guests', event.target.value);
            }}
          />
          <Input
            type="datetime-local"
            label={t('eventDate')}
            min={minDate}
            max={maxDate}
            value={form.eventDate}
            error={errors.eventDate}
            hint={t('eventDateHint', { hours: rules.minLeadHours })}
            onChange={(event) => {
              set('eventDate', event.target.value);
            }}
          />
          <Select
            label={t('eventType')}
            placeholder={t('eventTypePlaceholder')}
            options={EVENT_TYPES.map((type) => ({ value: type, label: t(`eventTypes.${type}`) }))}
            value={form.eventType}
            error={errors.eventType}
            onChange={(event) => {
              set('eventType', event.target.value as EventType);
            }}
          />
          <Input
            label={t('venue')}
            hint={t('venueHint')}
            value={form.venue}
            error={errors.venue}
            maxLength={200}
            onChange={(event) => {
              set('venue', event.target.value);
            }}
          />
          <Input
            label={t('name')}
            autoComplete="name"
            value={form.name}
            error={errors.name}
            maxLength={100}
            onChange={(event) => {
              set('name', event.target.value);
            }}
          />
          <Input
            type="tel"
            label={t('phone')}
            hint={t('phoneHint')}
            autoComplete="tel"
            inputMode="tel"
            value={form.phone}
            error={errors.phone}
            onChange={(event) => {
              set('phone', event.target.value);
            }}
          />
        </div>
        <Textarea
          label={t('notes')}
          value={form.notes}
          maxLength={1000}
          onChange={(event) => {
            set('notes', event.target.value);
          }}
        />
      </div>

      <aside className="flex flex-col gap-4 self-start rounded-md border-4 border-double border-primary bg-surface p-5 lg:sticky lg:top-40">
        <h2 className="flex items-center gap-2 text-xl font-semibold">
          <CalendarCheckIcon aria-hidden weight="duotone" className="size-6 text-primary" />
          {pm('estimateTitle')}
        </h2>
        <div aria-live="polite">
          {estimatePaisa !== null && tier && guests ? (
            <>
              <p className="text-3xl font-semibold text-primary tabular">
                {formatTaka(estimatePaisa, locale)}
              </p>
              <p className="mt-1 text-sm text-ink-muted tabular">
                {pm('estimateLine', {
                  guests,
                  perHead: formatTaka(toPaisa(tier.perHeadPrice), locale),
                })}
              </p>
            </>
          ) : (
            <p className="text-ink-muted">
              {tooFew ? pm('guestsTooFew', { count: tier.minGuests }) : pm('estimateEmpty')}
            </p>
          )}
        </div>
        <p className="text-sm text-ink-muted">{pm('estimateNote')}</p>
        {formError ? (
          <p
            role="alert"
            className="rounded-md bg-red-50 px-3 py-2 text-sm font-medium text-red-700"
          >
            {formError}
          </p>
        ) : null}
        <Button type="submit" size="lg" disabled={booking.isPending}>
          {booking.isPending ? t('submitting') : t('submit')}
        </Button>
      </aside>
    </form>
  );
}
