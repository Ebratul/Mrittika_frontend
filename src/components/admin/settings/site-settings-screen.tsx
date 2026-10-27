'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { type SubmitEvent, useState } from 'react';

import { MoneyInput } from '@/components/admin/money-input';
import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { ToggleField } from '@/components/admin/toggle-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { SettingKey } from '@/lib/admin/api-types';
import { wholeNumber } from '@/lib/admin/form-checks';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { useFormMessage } from '@/lib/admin/use-form-message';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';
import { fromPaisa, toPaisa } from '@/lib/format';

interface Settings {
  bkash: string;
  nagad: string;
  minLeadHours: string;
  sameDayAllowed: boolean;
  dailySalesTarget: number | null;
}

const PHONE = /^01[3-9]\d{8}$/;

/** The registry's values arrive untyped; each is read with the type the API's registry gives it. */
function read(values: Record<string, unknown>): Settings {
  const text = (key: string) => {
    const value = values[key];
    return typeof value === 'string' ? value : '';
  };
  const lead = values['order.minLeadHours'];
  const target = values['accounts.dailySalesTarget'];
  return {
    bkash: text('payment.bkashNumber'),
    nagad: text('payment.nagadNumber'),
    minLeadHours: typeof lead === 'number' ? String(lead) : '',
    sameDayAllowed: values['order.sameDayAllowed'] === true,
    dailySalesTarget: typeof target === 'string' ? toPaisa(target) : null,
  };
}

function SettingsForm({ initial }: { initial: Settings }) {
  const t = useTranslations('adminSettings.site');
  const common = useTranslations('adminCommon');
  const message = useFormMessage();
  const [draft, setDraft] = useState(initial);
  const [shown, setShown] = useState(false);
  const set = (change: Partial<Settings>) => {
    setDraft((before) => ({ ...before, ...change }));
  };
  const errors = {
    bkash: draft.bkash === '' || PHONE.test(draft.bkash) ? undefined : 'invalidPhone',
    nagad: draft.nagad === '' || PHONE.test(draft.nagad) ? undefined : 'invalidPhone',
    minLeadHours: wholeNumber(draft.minLeadHours, 0, 168),
    dailySalesTarget:
      draft.dailySalesTarget !== null && Number.isNaN(draft.dailySalesTarget)
        ? 'invalidAmount'
        : undefined,
  };
  const show = (error: string | undefined) => (shown ? message(error) : undefined);

  const save = useAdminMutation({
    mutationFn: async (changes: { key: SettingKey; value: unknown }[]) => {
      for (const { key, value } of changes)
        unwrap(
          await adminApi.PUT('/api/v1/admin/site-settings/{key}', {
            params: { path: { key } },
            body: { value },
          }),
        );
    },
    successMessage: common('saved'),
    invalidate: [adminKeys.resource('site-settings')],
  });

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setShown(true);
    if (Object.values(errors).some(Boolean)) return;
    const next: [SettingKey, unknown, unknown][] = [
      ['payment.bkashNumber', draft.bkash, initial.bkash],
      ['payment.nagadNumber', draft.nagad, initial.nagad],
      ['order.minLeadHours', Number(draft.minLeadHours), Number(initial.minLeadHours)],
      ['order.sameDayAllowed', draft.sameDayAllowed, initial.sameDayAllowed],
      [
        'accounts.dailySalesTarget',
        draft.dailySalesTarget === null ? null : fromPaisa(draft.dailySalesTarget),
        initial.dailySalesTarget === null ? null : fromPaisa(initial.dailySalesTarget),
      ],
    ];
    save.mutate(
      next.filter(([, value, before]) => value !== before).map(([key, value]) => ({ key, value })),
    );
  }

  return (
    <form noValidate onSubmit={onSubmit} className="flex max-w-2xl flex-col gap-6">
      <fieldset className="flex flex-col gap-4 rounded-md border border-line bg-surface p-4 sm:p-5">
        <legend className="px-1 text-lg font-semibold">{t('payments')}</legend>
        <Input
          label={t('bkash')}
          hint={t('phoneHint')}
          inputMode="tel"
          value={draft.bkash}
          error={show(errors.bkash)}
          onChange={(event) => {
            set({ bkash: event.target.value.trim() });
          }}
        />
        <Input
          label={t('nagad')}
          hint={t('phoneHint')}
          inputMode="tel"
          value={draft.nagad}
          error={show(errors.nagad)}
          onChange={(event) => {
            set({ nagad: event.target.value.trim() });
          }}
        />
      </fieldset>
      <fieldset className="flex flex-col gap-4 rounded-md border border-line bg-surface p-4 sm:p-5">
        <legend className="px-1 text-lg font-semibold">{t('orders')}</legend>
        <Input
          label={t('minLeadHours')}
          hint={t('minLeadHoursHint')}
          inputMode="numeric"
          value={draft.minLeadHours}
          error={show(errors.minLeadHours)}
          onChange={(event) => {
            set({ minLeadHours: event.target.value });
          }}
        />
        <ToggleField
          label={t('sameDay')}
          hint={t('sameDayHint')}
          checked={draft.sameDayAllowed}
          onChange={(sameDayAllowed) => {
            set({ sameDayAllowed });
          }}
        />
      </fieldset>
      <fieldset className="flex flex-col gap-4 rounded-md border border-line bg-surface p-4 sm:p-5">
        <legend className="px-1 text-lg font-semibold">{t('accounts')}</legend>
        <MoneyInput
          label={t('dailyTarget')}
          hint={t('dailyTargetHint')}
          value={draft.dailySalesTarget}
          error={show(errors.dailySalesTarget)}
          onChange={(dailySalesTarget) => {
            set({ dailySalesTarget });
          }}
        />
      </fieldset>
      <Button type="submit" className="self-start" disabled={save.isPending}>
        {save.isPending ? common('saving') : common('save')}
      </Button>
    </form>
  );
}

export function SiteSettingsScreen() {
  const t = useTranslations('adminSettings.site');
  const settings = useQuery({
    queryKey: adminKeys.list('site-settings'),
    queryFn: async () => unwrap(await adminApi.GET('/api/v1/admin/site-settings')),
  });
  return (
    <>
      <PageHeader title={t('title')} description={t('intro')} />
      <QueryState query={settings}>
        {(values) => <SettingsForm key={settings.dataUpdatedAt} initial={read(values)} />}
      </QueryState>
    </>
  );
}
