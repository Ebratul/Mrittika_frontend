'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { type SubmitEvent, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { useRouter } from '@/i18n/navigation';
import { errorKind, requestIdOf } from '@/lib/admin/api-errors';
import { ADMIN_CHANGE_PASSWORD, safeAdminNext } from '@/lib/admin/next-path';
import { adminKeys } from '@/lib/admin/query-keys';
import { staffUserFromLogin } from '@/lib/admin/staff-session';
import { adminApi } from '@/lib/api/admin-browser';
import { setStaffToken } from '@/lib/api/admin-session';
import { ApiError, isApiErrorBody } from '@/lib/api/errors';

import { AuthFrame } from './auth-frame';
import { formText } from './form-text';

export function LoginScreen() {
  const t = useTranslations('adminAuth');
  const router = useRouter();
  const client = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError(null);
    const result = await adminApi
      .POST('/api/v1/auth/staff/login', {
        params: { header: { 'X-Requested-With': 'mcs' } },
        body: { email: formText(form, 'email').trim(), password: formText(form, 'password') },
      })
      .catch(() => null);
    setBusy(false);
    if (!result?.data) {
      const apiError = isApiErrorBody(result?.error) ? new ApiError(result.error) : null;
      if (apiError?.code === 'INVALID_CREDENTIALS' || errorKind(apiError) === 'validation')
        setError(t('invalidCredentials'));
      else if (errorKind(apiError) === 'rateLimited') setError(t('tooManyAttempts'));
      else {
        const id = requestIdOf(apiError);
        setError(id ? `${t('failed')} ${t('reference', { id })}` : t('failed'));
      }
      return;
    }
    setStaffToken(result.data.accessToken);
    client.setQueryData(adminKeys.me(), staffUserFromLogin(result.data.user));
    if (result.data.user.mustChangePassword) {
      router.replace(ADMIN_CHANGE_PASSWORD);
      return;
    }
    router.replace(safeAdminNext(new URLSearchParams(window.location.search).get('next')));
  }

  return (
    <AuthFrame title={t('loginTitle')} intro={t('loginIntro')}>
      <form onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-4" noValidate>
        <Input label={t('email')} name="email" type="email" autoComplete="username" required />
        <PasswordInput
          label={t('password')}
          name="password"
          showLabel={t('showPassword')}
          hideLabel={t('hidePassword')}
          autoComplete="current-password"
          required
        />
        {error ? (
          <p
            role="alert"
            className="rounded-sm bg-red-50 px-3 py-2 text-sm font-medium text-red-700"
          >
            {error}
          </p>
        ) : null}
        <Button type="submit" size="lg" disabled={busy}>
          {busy ? t('signingIn') : t('signIn')}
        </Button>
      </form>
    </AuthFrame>
  );
}
