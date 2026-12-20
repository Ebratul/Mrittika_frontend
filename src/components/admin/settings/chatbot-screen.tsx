'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { type SubmitEvent, useState } from 'react';

import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { ToggleField } from '@/components/admin/toggle-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import type { ChatbotCheck, ChatbotSettings, ChatbotSettingsWrite } from '@/lib/admin/api-types';
import {
  blankToNull,
  isClean,
  optionalText,
  optionalUrl,
  wholeNumber,
} from '@/lib/admin/form-checks';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { useFormMessage } from '@/lib/admin/use-form-message';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';

const KEYS = ['apiKey', 'embeddingApiKey', 'langsmithApiKey'] as const;
type KeyName = (typeof KEYS)[number];

const TEXTS = [
  'baseUrl',
  'model',
  'embeddingBaseUrl',
  'embeddingModel',
  'langsmithProject',
  'instructions',
] as const;
type TextName = (typeof TEXTS)[number];

const PLACEHOLDERS: Partial<Record<TextName, string>> = {
  baseUrl: 'https://api.openai.com/v1',
  embeddingBaseUrl: 'https://api.openai.com/v1',
};

/** A key field: blank keeps the stored key, typing replaces it, the checkbox removes it. */
interface KeyDraft {
  value: string;
  remove: boolean;
}

function keyChange({ value, remove }: KeyDraft): string | null | undefined {
  if (value.trim()) return value.trim();
  return remove ? null : undefined;
}

function ChatbotForm({ initial }: { initial: ChatbotSettings }) {
  const t = useTranslations('adminSettings.chatbot');
  const common = useTranslations('adminCommon');
  const message = useFormMessage();
  const [enabled, setEnabled] = useState(initial.enabled);
  const [daily, setDaily] = useState(String(initial.dailyModelReplies));
  const [texts, setTexts] = useState(
    () =>
      Object.fromEntries(TEXTS.map((name) => [name, initial[name] ?? ''])) as Record<
        TextName,
        string
      >,
  );
  const [keys, setKeys] = useState(
    () =>
      Object.fromEntries(KEYS.map((name) => [name, { value: '', remove: false }])) as Record<
        KeyName,
        KeyDraft
      >,
  );
  const [shown, setShown] = useState(false);

  const errors = {
    baseUrl: optionalUrl(texts.baseUrl),
    embeddingBaseUrl: optionalUrl(texts.embeddingBaseUrl),
    model: optionalText(texts.model, 200),
    embeddingModel: optionalText(texts.embeddingModel, 200),
    langsmithProject: optionalText(texts.langsmithProject, 100),
    instructions: optionalText(texts.instructions, 2000),
    daily: wholeNumber(daily, 0, 10_000),
  };
  const show = (error: string | undefined) => (shown ? message(error) : undefined);

  const save = useAdminMutation({
    mutationFn: async (body: ChatbotSettingsWrite) =>
      unwrap(await adminApi.PUT('/api/v1/admin/chatbot', { body })),
    successMessage: common('saved'),
    invalidate: [adminKeys.resource('chatbot')],
  });

  function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setShown(true);
    if (!isClean(errors)) return;
    save.mutate({
      enabled,
      dailyModelReplies: Number(daily),
      baseUrl: blankToNull(texts.baseUrl),
      model: blankToNull(texts.model),
      embeddingBaseUrl: blankToNull(texts.embeddingBaseUrl),
      embeddingModel: blankToNull(texts.embeddingModel),
      langsmithProject: blankToNull(texts.langsmithProject),
      instructions: blankToNull(texts.instructions),
      apiKey: keyChange(keys.apiKey),
      embeddingApiKey: keyChange(keys.embeddingApiKey),
      langsmithApiKey: keyChange(keys.langsmithApiKey),
    });
  }

  const textField = (name: Exclude<TextName, 'instructions'>) => (
    <Input
      label={t(`fields.${name}`)}
      hint={t(`hints.${name}`)}
      placeholder={PLACEHOLDERS[name]}
      autoComplete="off"
      spellCheck={false}
      value={texts[name]}
      error={show(errors[name])}
      onChange={(event) => {
        setTexts((before) => ({ ...before, [name]: event.target.value }));
      }}
    />
  );

  const keyField = (name: KeyName) => {
    const stored = initial[`${name}Hint`];
    const change = (draft: Partial<KeyDraft>) => {
      setKeys((before) => ({ ...before, [name]: { ...before[name], ...draft } }));
    };
    return (
      <div className="flex flex-col gap-2">
        <Input
          type="password"
          label={t(`fields.${name}`)}
          hint={stored ? t('keyStored', { hint: stored }) : t(`hints.${name}`)}
          // Browsers ignore "off" here and would offer the admin's own password.
          autoComplete="new-password"
          disabled={!initial.canStoreKeys || keys[name].remove}
          value={keys[name].value}
          onChange={(event) => {
            change({ value: event.target.value });
          }}
        />
        {stored ? (
          <label className="flex min-h-8 items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="size-4"
              checked={keys[name].remove}
              onChange={(event) => {
                change({ remove: event.target.checked, value: '' });
              }}
            />
            {t('removeKey', { name: t(`fields.${name}`) })}
          </label>
        ) : null}
      </div>
    );
  };

  const section = 'flex flex-col gap-4 rounded-md border border-line bg-surface p-4 sm:p-5';
  return (
    <form noValidate onSubmit={onSubmit} className="flex max-w-2xl flex-col gap-6">
      {initial.agentConfigured ? null : <Notice>{t('agentMissing')}</Notice>}
      {initial.canStoreKeys ? null : <Notice>{t('encryptionMissing')}</Notice>}
      <fieldset className={section}>
        <legend className="px-1 text-lg font-semibold">{t('general')}</legend>
        <ToggleField
          label={t('fields.enabled')}
          hint={t('hints.enabled')}
          checked={enabled}
          onChange={setEnabled}
        />
        <Input
          label={t('fields.dailyModelReplies')}
          hint={t('hints.dailyModelReplies')}
          inputMode="numeric"
          value={daily}
          error={show(errors.daily)}
          onChange={(event) => {
            setDaily(event.target.value);
          }}
        />
        <Textarea
          label={t('fields.instructions')}
          hint={t('hints.instructions')}
          rows={4}
          value={texts.instructions}
          error={show(errors.instructions)}
          onChange={(event) => {
            setTexts((before) => ({ ...before, instructions: event.target.value }));
          }}
        />
      </fieldset>
      <fieldset className={section}>
        <legend className="px-1 text-lg font-semibold">{t('llm')}</legend>
        {keyField('apiKey')}
        {textField('model')}
        {textField('baseUrl')}
      </fieldset>
      <fieldset className={section}>
        <legend className="px-1 text-lg font-semibold">{t('embedding')}</legend>
        {textField('embeddingModel')}
        {keyField('embeddingApiKey')}
        {textField('embeddingBaseUrl')}
      </fieldset>
      <fieldset className={section}>
        <legend className="px-1 text-lg font-semibold">{t('langsmith')}</legend>
        {keyField('langsmithApiKey')}
        {textField('langsmithProject')}
      </fieldset>
      <Button type="submit" className="self-start" disabled={save.isPending}>
        {save.isPending ? common('saving') : common('save')}
      </Button>
    </form>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p role="note" className="rounded-md border border-danger p-4 text-sm text-danger">
      {children}
    </p>
  );
}

const PARTS = ['agent', 'model', 'embeddings'] as const;

/** Tries what is saved, not what is typed: the keys never come back to the browser. */
function ConnectionCheck() {
  const t = useTranslations('adminSettings.chatbot');
  const check = useAdminMutation<undefined, ChatbotCheck>({
    mutationFn: async () => unwrap(await adminApi.POST('/api/v1/admin/chatbot/check')),
  });
  return (
    <section className="mt-6 flex max-w-2xl flex-col gap-4 rounded-md border border-line bg-surface p-4 sm:p-5">
      <div>
        <h2 className="text-lg font-semibold">{t('check.title')}</h2>
        <p className="text-sm text-ink-muted">{t('check.intro')}</p>
      </div>
      <Button
        variant="secondary"
        className="self-start"
        disabled={check.isPending}
        onClick={() => {
          check.mutate(undefined);
        }}
      >
        {check.isPending ? t('check.running') : t('check.run')}
      </Button>
      <div role="status">
        {check.data ? (
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
            {PARTS.map((part) => (
              <div key={part} className="contents">
                <dt className="font-semibold">{t(`check.parts.${part}`)}</dt>
                <dd>{t(`check.results.${check.data[part]}`)}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </section>
  );
}

export function ChatbotScreen() {
  const t = useTranslations('adminSettings.chatbot');
  const settings = useQuery({
    queryKey: adminKeys.list('chatbot'),
    queryFn: async () => unwrap(await adminApi.GET('/api/v1/admin/chatbot')),
  });
  return (
    <>
      <PageHeader title={t('title')} description={t('intro')} />
      <QueryState query={settings}>
        {(values) => (
          <>
            <ChatbotForm key={settings.dataUpdatedAt} initial={values} />
            <ConnectionCheck />
          </>
        )}
      </QueryState>
    </>
  );
}
