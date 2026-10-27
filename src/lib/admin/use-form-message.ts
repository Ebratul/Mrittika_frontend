'use client';

import { useTranslations } from 'next-intl';
import { useCallback } from 'react';

/** Translates a schema message key (adminCommon.form.*); a message from the API is shown as it came. */
export function useFormMessage() {
  const t = useTranslations('adminCommon.form');
  return useCallback(
    (message: string | undefined) => {
      if (!message) return undefined;
      return t.has(message) ? t(message) : message;
    },
    [t],
  );
}
