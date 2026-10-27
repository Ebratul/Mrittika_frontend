'use client';

import { type QueryKey, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useCallback } from 'react';

import { useToast } from '@/components/ui/toast';
import { ApiError } from '@/lib/api/errors';

import { errorKind, requestIdOf } from './api-errors';

/** One sentence for any failed admin action, with the request id when the cause is not the user's to fix. */
export function useErrorMessage() {
  const t = useTranslations('adminCommon.errors');
  return useCallback(
    (error: unknown): string => {
      const kind = errorKind(error);
      if (kind === 'conflict' && error instanceof ApiError) return error.message;
      if (kind !== 'unexpected') return t(kind);
      const id = requestIdOf(error);
      return id ? t('unexpectedWithId', { id }) : t('unexpected');
    },
    [t],
  );
}

interface Optimistic<TVariables> {
  queryKey: QueryKey;
  /** The cached value as it will look after the change; the old value comes back if the API refuses. */
  update: (current: unknown, variables: TVariables) => unknown;
}

export interface AdminMutationOptions<TVariables, TData> {
  mutationFn: (variables: TVariables) => Promise<TData>;
  /** Toast after success; omit for silent changes. */
  successMessage?: string | ((data: TData, variables: TVariables) => string);
  /** Queries to refetch afterwards (prefix match). */
  invalidate?: readonly QueryKey[];
  optimistic?: Optimistic<TVariables>;
  onSuccess?: (data: TData, variables: TVariables) => void;
  onError?: (error: unknown, variables: TVariables) => void;
}

/**
 * Every admin change goes through here: a toast either way, the API error explained (request id included when it is
 * unexpected), optional optimistic cache updates rolled back on failure, and the affected lists refetched.
 */
export function useAdminMutation<TVariables = void, TData = unknown>(
  options: AdminMutationOptions<TVariables, TData>,
) {
  const client = useQueryClient();
  const toast = useToast();
  const message = useErrorMessage();
  const { optimistic } = options;

  return useMutation<TData, unknown, TVariables, { previous: unknown }>({
    mutationFn: options.mutationFn,
    onMutate: optimistic
      ? async (variables) => {
          await client.cancelQueries({ queryKey: optimistic.queryKey });
          const previous = client.getQueryData(optimistic.queryKey);
          client.setQueryData(optimistic.queryKey, optimistic.update(previous, variables));
          return { previous };
        }
      : undefined,
    onSuccess: (data, variables) => {
      const { successMessage } = options;
      if (successMessage)
        toast(
          typeof successMessage === 'string' ? successMessage : successMessage(data, variables),
        );
      options.onSuccess?.(data, variables);
    },
    onError: (error, variables, context) => {
      if (optimistic && context) client.setQueryData(optimistic.queryKey, context.previous);
      toast(message(error), 'danger');
      options.onError?.(error, variables);
    },
    onSettled: async () => {
      const keys = [...(options.invalidate ?? []), ...(optimistic ? [optimistic.queryKey] : [])];
      await Promise.all(keys.map((queryKey) => client.invalidateQueries({ queryKey })));
    },
  });
}
