'use client';

import { useTranslations } from 'next-intl';
import { useCallback } from 'react';

import { useFormMessage } from '@/lib/admin/use-form-message';

/** Field messages for the accounts forms: their own keys first, then the shared adminCommon.form ones. */
export function useFieldMessage() {
  const own = useTranslations('adminAccounts.form');
  const common = useFormMessage();
  return useCallback(
    (key: string | undefined) => {
      if (!key) return undefined;
      return own.has(key) ? own(key) : common(key);
    },
    [own, common],
  );
}
