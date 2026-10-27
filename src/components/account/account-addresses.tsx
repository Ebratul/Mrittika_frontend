'use client';

import { MapPinIcon, PencilSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react/ssr';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { type SyntheticEvent, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/toast';
import type { Locale } from '@/i18n/routing';
import { browserApi } from '@/lib/api/browser';
import { unwrap } from '@/lib/api/errors';
import { useDeliveryZones } from '@/lib/checkout/queries';

const ADDRESSES = ['customer', 'addresses'] as const;

interface Draft {
  id: string | null;
  label: string;
  zoneId: string;
  addressLine: string;
  landmark: string;
}

const EMPTY: Draft = { id: null, label: '', zoneId: '', addressLine: '', landmark: '' };

export function AccountAddresses() {
  const t = useTranslations('account.addresses');
  const locale = useLocale() as Locale;
  const toast = useToast();
  const queryClient = useQueryClient();
  const zones = useDeliveryZones(locale);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [errors, setErrors] = useState<{ zoneId?: string; addressLine?: string; form?: string }>(
    {},
  );

  const addresses = useQuery({
    queryKey: ADDRESSES,
    queryFn: async ({ signal }) =>
      unwrap(await browserApi.GET('/api/v1/customers/me/addresses', { signal })),
  });

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ['customer'] });
  };

  const save = useMutation({
    mutationFn: async (value: Draft) => {
      const body = {
        label: value.label.trim() || null,
        zoneId: value.zoneId,
        addressLine: value.addressLine.trim(),
        landmark: value.landmark.trim() || null,
      };
      return value.id
        ? unwrap(
            await browserApi.PATCH('/api/v1/customers/me/addresses/{id}', {
              params: { path: { id: value.id } },
              body,
            }),
          )
        : unwrap(await browserApi.POST('/api/v1/customers/me/addresses', { body }));
    },
    onSuccess: () => {
      setDraft(null);
      toast(t('saved'));
      refresh();
    },
    onError: () => {
      setErrors({ form: t('failed') });
    },
  });

  const makeDefault = useMutation({
    mutationFn: async (id: string) =>
      unwrap(
        await browserApi.PATCH('/api/v1/customers/me/addresses/{id}', {
          params: { path: { id } },
          body: { isDefault: true },
        }),
      ),
    onSuccess: refresh,
    onError: () => {
      toast(t('failed'), 'danger');
    },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { response } = await browserApi.DELETE('/api/v1/customers/me/addresses/{id}', {
        params: { path: { id } },
      });
      if (!response.ok) throw new Error(String(response.status));
    },
    onSuccess: () => {
      toast(t('deleted'));
      refresh();
    },
    onError: () => {
      toast(t('failed'), 'danger');
    },
  });

  function onSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft) return;
    const next = {
      zoneId: draft.zoneId ? undefined : t('errorZone'),
      addressLine:
        draft.addressLine.trim().length >= 5 && draft.addressLine.trim().length <= 300
          ? undefined
          : t('errorLine'),
    };
    setErrors(next);
    if (next.zoneId || next.addressLine) return;
    save.mutate(draft);
  }

  const edit = (patch: Partial<Draft>) => {
    setDraft((current) => (current ? { ...current, ...patch } : current));
  };

  if (addresses.isPending) return <Skeleton className="h-32" />;
  if (addresses.isError) return <p className="text-danger">{t('failed')}</p>;

  return (
    <div className="flex flex-col gap-4">
      {addresses.data.length === 0 ? <p className="text-ink-muted">{t('empty')}</p> : null}
      <ul className="flex flex-col gap-3">
        {addresses.data.map((address) => (
          <li
            key={address.id}
            className="flex flex-wrap items-start gap-3 rounded-md border border-line bg-surface p-4"
          >
            <MapPinIcon aria-hidden weight="duotone" className="mt-0.5 size-6 text-primary" />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="flex flex-wrap items-center gap-2 font-semibold">
                {address.label ??
                  (locale === 'en' && address.zone.nameEn
                    ? address.zone.nameEn
                    : address.zone.nameBn)}
                {address.isDefault ? <Badge tone="success">{t('default')}</Badge> : null}
              </span>
              <span>{address.addressLine}</span>
              <span className="text-sm text-ink-muted">
                {[
                  locale === 'en' && address.zone.nameEn
                    ? address.zone.nameEn
                    : address.zone.nameBn,
                  address.landmark,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            </div>
            <div className="flex flex-wrap gap-1">
              {address.isDefault ? null : (
                <Button
                  variant="ghost"
                  disabled={makeDefault.isPending}
                  onClick={() => {
                    makeDefault.mutate(address.id);
                  }}
                >
                  {t('makeDefault')}
                </Button>
              )}
              <Button
                variant="ghost"
                aria-label={`${t('edit')}: ${address.addressLine}`}
                onClick={() => {
                  setErrors({});
                  setDraft({
                    id: address.id,
                    label: address.label ?? '',
                    zoneId: address.zone.id,
                    addressLine: address.addressLine,
                    landmark: address.landmark ?? '',
                  });
                }}
              >
                <PencilSimpleIcon aria-hidden weight="duotone" className="size-5" />
                {t('edit')}
              </Button>
              <Button
                variant="ghost"
                className="text-danger"
                aria-label={`${t('delete')}: ${address.addressLine}`}
                disabled={remove.isPending}
                onClick={() => {
                  remove.mutate(address.id);
                }}
              >
                <TrashIcon aria-hidden weight="duotone" className="size-5" />
                {t('delete')}
              </Button>
            </div>
          </li>
        ))}
      </ul>

      {draft ? (
        <form
          onSubmit={onSubmit}
          noValidate
          className="flex max-w-xl flex-col gap-4 rounded-md border border-line bg-surface p-5"
        >
          <h3 className="text-lg font-semibold">{draft.id ? t('editTitle') : t('add')}</h3>
          <Input
            label={t('label')}
            value={draft.label}
            maxLength={60}
            onChange={(event) => {
              edit({ label: event.target.value });
            }}
          />
          <Select
            label={t('zone')}
            placeholder={t('zonePlaceholder')}
            error={errors.zoneId}
            value={draft.zoneId}
            options={(zones.data ?? []).map((zone) => ({ value: zone.id, label: zone.name }))}
            onChange={(event) => {
              edit({ zoneId: event.target.value });
            }}
          />
          <Input
            label={t('line')}
            autoComplete="street-address"
            error={errors.addressLine}
            value={draft.addressLine}
            onChange={(event) => {
              edit({ addressLine: event.target.value });
            }}
          />
          <Input
            label={t('landmark')}
            value={draft.landmark}
            maxLength={200}
            onChange={(event) => {
              edit({ landmark: event.target.value });
            }}
          />
          {errors.form ? (
            <p role="alert" className="text-sm font-medium text-danger">
              {errors.form}
            </p>
          ) : null}
          <div className="flex gap-2">
            <Button type="submit" disabled={save.isPending}>
              {t('save')}
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setDraft(null);
              }}
            >
              {t('cancel')}
            </Button>
          </div>
        </form>
      ) : (
        <Button
          variant="secondary"
          className="self-start"
          onClick={() => {
            setErrors({});
            setDraft(EMPTY);
          }}
        >
          <PlusIcon aria-hidden weight="bold" className="size-5" />
          {t('add')}
        </Button>
      )}
    </div>
  );
}
