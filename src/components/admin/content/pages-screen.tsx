'use client';

import { PencilSimpleIcon, PlusIcon } from '@phosphor-icons/react/ssr';
import { useQuery } from '@tanstack/react-query';
import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';

import { AdminEmptyState } from '@/components/admin/admin-empty-state';
import { FormSheet } from '@/components/admin/form-sheet';
import { MarkdownEditor } from '@/components/admin/markdown-editor';
import { PageHeader } from '@/components/admin/page-header';
import { QueryState } from '@/components/admin/query-state';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { Input } from '@/components/ui/input';
import { Tabs } from '@/components/ui/tabs';
import type { AdminPage, PageWrite } from '@/lib/admin/api-types';
import { blankToNull, isClean, optionalText, requiredText } from '@/lib/admin/form-checks';
import { adminKeys } from '@/lib/admin/query-keys';
import { useAdminMutation } from '@/lib/admin/use-admin-mutation';
import { useFormMessage } from '@/lib/admin/use-form-message';
import { adminApi } from '@/lib/api/admin-browser';
import { unwrap } from '@/lib/api/errors';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function PageSheet({ page, onClose }: { page: AdminPage | null; onClose: () => void }) {
  const t = useTranslations('adminContent.pages');
  const common = useTranslations('adminCommon');
  const message = useFormMessage();
  const [slug, setSlug] = useState(page?.slug ?? '');
  const [draft, setDraft] = useState({
    titleBn: page?.titleBn ?? '',
    titleEn: page?.titleEn ?? '',
    bodyBn: page?.bodyBn ?? '',
    bodyEn: page?.bodyEn ?? '',
  });
  const [shown, setShown] = useState(false);
  const errors = {
    slug: SLUG.test(slug) && slug.length <= 80 ? undefined : 'invalidSlug',
    titleBn: requiredText(draft.titleBn, 160),
    titleEn: optionalText(draft.titleEn, 160),
    bodyBn: requiredText(draft.bodyBn, 50000),
    bodyEn: optionalText(draft.bodyEn, 50000),
  };
  const show = (error: string | undefined) => {
    if (!shown || !error) return undefined;
    return error === 'invalidSlug' ? t('invalidSlug') : message(error);
  };
  const save = useAdminMutation({
    mutationFn: async (body: PageWrite) =>
      unwrap(
        await adminApi.PUT('/api/v1/admin/pages/{slug}', { params: { path: { slug } }, body }),
      ),
    successMessage: common('saved'),
    invalidate: [adminKeys.resource('pages')],
    onSuccess: onClose,
  });
  const set = (change: Partial<typeof draft>) => {
    setDraft((before) => ({ ...before, ...change }));
  };

  return (
    <FormSheet
      open
      onClose={onClose}
      title={page ? t('editNamed', { name: page.titleBn }) : t('new')}
      submitLabel={common('save')}
      busy={save.isPending}
      onSubmit={() => {
        setShown(true);
        if (!isClean(errors)) return;
        save.mutate({
          titleBn: draft.titleBn.trim(),
          titleEn: blankToNull(draft.titleEn),
          bodyBn: draft.bodyBn,
          bodyEn: blankToNull(draft.bodyEn),
        });
      }}
    >
      {page ? null : (
        <Input
          label={t('slug')}
          hint={t('slugHint')}
          required
          value={slug}
          error={show(errors.slug)}
          onChange={(event) => {
            setSlug(event.target.value.toLowerCase());
          }}
        />
      )}
      <Tabs
        label={t('languages')}
        tabs={[
          {
            id: 'bn',
            label: common('bangla'),
            content: (
              <div className="flex flex-col gap-4">
                <Input
                  label={common('titleBn')}
                  required
                  value={draft.titleBn}
                  error={show(errors.titleBn)}
                  onChange={(event) => {
                    set({ titleBn: event.target.value });
                  }}
                />
                <MarkdownEditor
                  label={t('bodyBn')}
                  value={draft.bodyBn}
                  error={show(errors.bodyBn)}
                  onChange={(bodyBn) => {
                    set({ bodyBn });
                  }}
                />
              </div>
            ),
          },
          {
            id: 'en',
            label: common('english'),
            content: (
              <div className="flex flex-col gap-4">
                <Input
                  label={common('titleEn')}
                  value={draft.titleEn}
                  error={show(errors.titleEn)}
                  onChange={(event) => {
                    set({ titleEn: event.target.value });
                  }}
                />
                <MarkdownEditor
                  label={t('bodyEn')}
                  value={draft.bodyEn}
                  error={show(errors.bodyEn)}
                  onChange={(bodyEn) => {
                    set({ bodyEn });
                  }}
                />
              </div>
            ),
          },
        ]}
      />
    </FormSheet>
  );
}

export function PagesScreen() {
  const t = useTranslations('adminContent.pages');
  const format = useFormatter();
  const [editing, setEditing] = useState<AdminPage | 'new' | null>(null);
  const pages = useQuery({
    queryKey: adminKeys.list('pages'),
    queryFn: async () => unwrap(await adminApi.GET('/api/v1/admin/pages')),
  });
  return (
    <>
      <PageHeader
        title={t('title')}
        description={t('intro')}
        actions={
          <Button
            onClick={() => {
              setEditing('new');
            }}
          >
            <PlusIcon aria-hidden className="size-5" />
            {t('new')}
          </Button>
        }
      />
      <QueryState query={pages}>
        {(list) =>
          list.length === 0 ? (
            <AdminEmptyState title={t('empty')} />
          ) : (
            <ul className="overflow-hidden rounded-md border border-line bg-surface">
              {list.map((page) => (
                <li
                  key={page.slug}
                  className="flex items-center gap-3 border-t border-line px-4 py-3 first:border-t-0"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{page.titleBn}</p>
                    <p className="text-sm text-ink-muted">
                      /{page.slug} ·{' '}
                      {t('updated', {
                        date: format.dateTime(new Date(page.updatedAt), {
                          dateStyle: 'medium',
                          timeZone: 'Asia/Dhaka',
                        }),
                      })}
                      {page.bodyEn ? null : ` · ${t('noEnglish')}`}
                    </p>
                  </div>
                  <IconButton
                    label={t('editNamed', { name: page.titleBn })}
                    icon={<PencilSimpleIcon aria-hidden weight="duotone" className="size-5" />}
                    onClick={() => {
                      setEditing(page);
                    }}
                  />
                </li>
              ))}
            </ul>
          )
        }
      </QueryState>
      {editing ? (
        <PageSheet
          page={editing === 'new' ? null : editing}
          onClose={() => {
            setEditing(null);
          }}
        />
      ) : null}
    </>
  );
}
