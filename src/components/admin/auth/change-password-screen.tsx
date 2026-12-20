'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { type SubmitEvent, useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { PasswordInput } from '@/components/ui/password-input';
import { useRouter } from '@/i18n/navigation';
import { errorKind, requestIdOf } from '@/lib/admin/api-errors';
import { ADMIN_HOME, ADMIN_LOGIN } from '@/lib/admin/next-path';
import { adminKeys } from '@/lib/admin/query-keys';
import { useStaffSession } from '@/lib/admin/staff-session';
import { adminApi } from '@/lib/api/admin-browser';
import { setStaffToken } from '@/lib/api/admin-session';
import { ApiError, isApiErrorBody } from '@/lib/api/errors';

import { AuthFrame } from './auth-frame';
import { formText } from './form-text';

const MIN_LENGTH = 10;

/** Also the forced first step for a temporary password: until it is changed the API allows nothing else. */
export function ChangePasswordScreen() {
  const t = useTranslations('adminAuth');
  const router = useRouter();
  const client = useQueryClient();
  const { user, error: sessionError } = useStaffSession();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (sessionError && errorKind(sessionError) === 'unauthorized')
      router.replace({ pathname: ADMIN_LOGIN, query: { next: '/admin/change-password' } });
  }, [sessionError, router]);

  async function onSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const currentPassword = formText(form, 'currentPassword');
    const newPassword = formText(form, 'newPassword');
    if (newPassword.length < MIN_LENGTH) {
      setError(t('passwordTooShort', { min: MIN_LENGTH }));
      return;
    }
    if (newPassword !== formText(form, 'confirmPassword')) {
      setError(t('passwordMismatch'));
      return;
    }
    setBusy(true);
    setError(null);
    const result = await adminApi
      .POST('/api/v1/auth/staff/change-password', { body: { currentPassword, newPassword } })
      .catch(() => null);
    setBusy(false);
    if (!result?.data) {
      const apiError = isApiErrorBody(result?.error) ? new ApiError(result.error) : null;
      if (apiError?.code === 'INVALID_CREDENTIALS' || apiError?.status === 401)
        setError(t('wrongCurrent'));
      else if (apiError?.code === 'PASSWORD_POLICY' || errorKind(apiError) === 'validation')
        setError(t('passwordPolicy', { min: MIN_LENGTH }));
      else {
        const id = requestIdOf(apiError);
        setError(id ? `${t('failed')} ${t('reference', { id })}` : t('failed'));
      }
      return;
    }
    setStaffToken(result.data.accessToken);
    if (user) client.setQueryData(adminKeys.me(), { ...user, mustChangePassword: false });
    router.replace(ADMIN_HOME);
  }

  return (
    <AuthFrame
      title={t('changeTitle')}
      intro={user?.mustChangePassword ? t('changeForcedIntro') : t('changeIntro')}
    >
      <form onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-4" noValidate>
        <PasswordInput
          label={t('currentPassword')}
          name="currentPassword"
          showLabel={t('showPassword')}
          hideLabel={t('hidePassword')}
          autoComplete="current-password"
          required
        />
        <PasswordInput
          label={t('newPassword')}
          name="newPassword"
          showLabel={t('showPassword')}
          hideLabel={t('hidePassword')}
          autoComplete="new-password"
          hint={t('passwordRule', { min: MIN_LENGTH })}
          required
        />
        <PasswordInput
          label={t('confirmPassword')}
          name="confirmPassword"
          showLabel={t('showPassword')}
          hideLabel={t('hidePassword')}
          autoComplete="new-password"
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
        <Button type="submit" size="lg" disabled={busy || !user}>
          {t('savePassword')}
        </Button>
      </form>
    </AuthFrame>
  );
}
