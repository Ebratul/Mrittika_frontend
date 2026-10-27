'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { type SyntheticEvent, useState } from 'react';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import type { Customer } from '@/lib/account/session';
import { browserApi } from '@/lib/api/browser';
import { unwrap } from '@/lib/api/errors';

const profileSchema = z.object({
  name: z.string().trim().max(80, 'nameLong'),
  email: z.union([z.literal(''), z.email('email')]),
});

export function AccountProfile({ customer }: { customer: Customer }) {
  const t = useTranslations('account.profile');
  const toast = useToast();
  const queryClient = useQueryClient();
  const [name, setName] = useState(customer.name ?? '');
  const [email, setEmail] = useState(customer.email ?? '');
  const [errors, setErrors] = useState<{ name?: string; email?: string; form?: string }>({});

  const save = useMutation({
    mutationFn: async (body: { name: string | null; email: string | null }) =>
      unwrap(await browserApi.PATCH('/api/v1/customers/me', { body })),
    onSuccess: (profile) => {
      queryClient.setQueryData(['customer', 'me'], profile);
      toast(t('saved'));
    },
    onError: () => {
      setErrors({ form: t('failed') });
    },
  });

  function onSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = profileSchema.safeParse({ name, email: email.trim() });
    if (!result.success) {
      const next: { name?: string; email?: string } = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0];
        if (field === 'name' || field === 'email') next[field] = t(`errors.${issue.message}`);
      }
      setErrors(next);
      return;
    }
    setErrors({});
    save.mutate({ name: result.data.name || null, email: result.data.email || null });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex max-w-md flex-col gap-4">
      <Input
        label={t('name')}
        autoComplete="name"
        error={errors.name}
        value={name}
        onChange={(event) => {
          setName(event.target.value);
        }}
      />
      <Input
        label={t('email')}
        type="email"
        autoComplete="email"
        error={errors.email}
        value={email}
        onChange={(event) => {
          setEmail(event.target.value);
        }}
      />
      {errors.form ? (
        <p role="alert" className="text-sm font-medium text-danger">
          {errors.form}
        </p>
      ) : null}
      <Button type="submit" className="self-start" disabled={save.isPending}>
        {t('save')}
      </Button>
    </form>
  );
}
