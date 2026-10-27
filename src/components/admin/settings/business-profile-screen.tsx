'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { type SubmitEvent, useState } from 'react';

import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { BusinessProfile, BusinessProfileWrite } from '@/lib/admin/api-types';
import {
  blankToNull,
  isClean,
  optionalText,
  optionalUrl,
  requiredText,
} from '@/lib/admin/form-checks';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { useFormMessage } from '@/lib/admin/use-form-message';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';

const SOCIAL = ['facebook', 'instagram', 'youtube', 'tiktok'] as const;
const STATS = ['yearsInBusiness', 'eventsServed', 'customersServed', 'dishesOnMenu'] as const;
const TEXT = [
  'nameBn',
  'nameEn',
  'taglineBn',
  'taglineEn',
  'ownerName',
  'addressBn',
  'addressEn',
  'whatsapp',
  'email',
  'mapUrl',
  'photoUrl',
] as const;
type TextField = (typeof TEXT)[number];
const LIMITS: Record<TextField, number> = {
  nameBn: 120,
  nameEn: 120,
  taglineBn: 200,
  taglineEn: 200,
  ownerName: 120,
  addressBn: 300,
  addressEn: 300,
  whatsapp: 32,
  email: 254,
  mapUrl: 500,
  photoUrl: 500,
};
const REQUIRED = new Set<TextField>(['nameBn', 'nameEn', 'addressBn']);
const URLS = new Set<TextField>(['mapUrl', 'photoUrl']);
const LONG = new Set<TextField>(['addressBn', 'addressEn']);

function ProfileForm({ profile }: { profile: BusinessProfile }) {
  const t = useTranslations('adminSettings.profile');
  const common = useTranslations('adminCommon');
  const message = useFormMessage();
  const [text, setText] = useState<Record<TextField, string>>(
    () =>
      Object.fromEntries(TEXT.map((field) => [field, profile[field] ?? ''])) as Record<
        TextField,
        string
      >,
  );
  const [phones, setPhones] = useState(profile.phones.join('\n'));
  const [social, setSocial] = useState<Record<string, string>>(() => ({ ...profile.social }));
  const [stats, setStats] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      STATS.map((key) => [key, profile.stats[key] === undefined ? '' : String(profile.stats[key])]),
    ),
  );
  const [shown, setShown] = useState(false);

  const errors: Record<string, string | undefined> = {
    ...Object.fromEntries(
      TEXT.map((field) => [
        field,
        REQUIRED.has(field)
          ? requiredText(text[field], LIMITS[field])
          : URLS.has(field)
            ? optionalUrl(text[field])
            : optionalText(text[field], LIMITS[field]),
      ]),
    ),
    ...Object.fromEntries(SOCIAL.map((key) => [`social.${key}`, optionalUrl(social[key] ?? '')])),
    ...Object.fromEntries(
      STATS.map((key) => [
        `stats.${key}`,
        /^\d*$/.test(stats[key] ?? '') ? undefined : 'invalidNumber',
      ]),
    ),
  };
  const show = (key: string) => (shown ? message(errors[key]) : undefined);

  const save = useAdminMutation({
    mutationFn: async (body: BusinessProfileWrite) =>
      unwrap(await adminApi.PUT('/api/v1/admin/business-profile', { body })),
    successMessage: common('saved'),
    invalidate: [adminKeys.resource('business-profile')],
  });

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setShown(true);
    if (!isClean(errors)) return;
    const socialLinks = Object.fromEntries(
      Object.entries(social).flatMap(([key, url]) => (url.trim() ? [[key, url.trim()]] : [])),
    );
    const statValues = Object.fromEntries(
      STATS.flatMap((key) => (stats[key] ? [[key, Number(stats[key])]] : [])),
    );
    save.mutate({
      nameBn: text.nameBn.trim(),
      nameEn: text.nameEn.trim(),
      taglineBn: blankToNull(text.taglineBn),
      taglineEn: blankToNull(text.taglineEn),
      ownerName: blankToNull(text.ownerName),
      addressBn: text.addressBn.trim(),
      addressEn: blankToNull(text.addressEn),
      whatsapp: blankToNull(text.whatsapp),
      email: blankToNull(text.email),
      mapUrl: blankToNull(text.mapUrl),
      photoUrl: blankToNull(text.photoUrl),
      phones: phones
        .split(/[\n,]/)
        .map((phone) => phone.trim())
        .filter(Boolean),
      social: socialLinks,
      stats: statValues,
    });
  }

  const section = 'flex flex-col gap-4 rounded-md border border-line bg-surface p-4 sm:p-5';
  return (
    <form noValidate onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-2">
      <fieldset className={section}>
        <legend className="px-1 text-lg font-semibold">{t('identity')}</legend>
        {TEXT.map((field) => {
          const props = {
            label: t(`fields.${field}`),
            required: REQUIRED.has(field),
            value: text[field],
            error: show(field),
          };
          const onChange = (value: string) => {
            setText((before) => ({ ...before, [field]: value }));
          };
          return LONG.has(field) ? (
            <Textarea
              key={field}
              {...props}
              onChange={(event) => {
                onChange(event.target.value);
              }}
            />
          ) : (
            <Input
              key={field}
              {...props}
              type={URLS.has(field) ? 'url' : field === 'email' ? 'email' : 'text'}
              onChange={(event) => {
                onChange(event.target.value);
              }}
            />
          );
        })}
      </fieldset>
      <div className="flex flex-col gap-6">
        <fieldset className={section}>
          <legend className="px-1 text-lg font-semibold">{t('contact')}</legend>
          <Textarea
            label={t('phones')}
            hint={t('phonesHint')}
            rows={3}
            value={phones}
            onChange={(event) => {
              setPhones(event.target.value);
            }}
          />
          {SOCIAL.map((key) => (
            <Input
              key={key}
              label={t(`social.${key}`)}
              type="url"
              value={social[key] ?? ''}
              error={show(`social.${key}`)}
              onChange={(event) => {
                setSocial((before) => ({ ...before, [key]: event.target.value }));
              }}
            />
          ))}
        </fieldset>
        <fieldset className={section}>
          <legend className="px-1 text-lg font-semibold">{t('stats')}</legend>
          <p className="text-sm text-ink-muted">{t('statsHint')}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {STATS.map((key) => (
              <Input
                key={key}
                label={t(`statFields.${key}`)}
                inputMode="numeric"
                value={stats[key] ?? ''}
                error={show(`stats.${key}`)}
                onChange={(event) => {
                  setStats((before) => ({ ...before, [key]: event.target.value }));
                }}
              />
            ))}
          </div>
        </fieldset>
        <Button type="submit" className="self-start" disabled={save.isPending}>
          {save.isPending ? common('saving') : common('save')}
        </Button>
      </div>
    </form>
  );
}

export function BusinessProfileScreen() {
  const t = useTranslations('adminSettings.profile');
  const profile = useQuery({
    queryKey: adminKeys.list('business-profile'),
    queryFn: async () => unwrap(await adminApi.GET('/api/v1/admin/business-profile')),
  });
  return (
    <>
      <PageHeader title={t('title')} description={t('intro')} />
      <QueryState query={profile}>
        {(loaded) => <ProfileForm key={loaded.updatedAt} profile={loaded} />}
      </QueryState>
    </>
  );
}
