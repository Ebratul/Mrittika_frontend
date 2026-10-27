'use client';

import { CheckCircleIcon, StarIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { type FieldErrors, type Resolver, useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { browserApi } from '@/lib/api/browser';
import { isApiErrorBody } from '@/lib/api/errors';
import { cn } from '@/lib/cn';

/** Same normalisation as the API: Bangla digits, spaces and a +880 prefix are accepted. */
function normalizePhone(input: string): string {
  const ascii = input.replace(/[০-৯]/g, (digit) => String('০১২৩৪৫৬৭৮৯'.indexOf(digit)));
  const digits = ascii.trim().replace(/[\s\-.()]/g, '');
  if (digits.startsWith('+880')) return `0${digits.slice(4)}`;
  if (digits.startsWith('880')) return `0${digits.slice(3)}`;
  return digits;
}

const reviewSchema = z.object({
  name: z.string().trim().min(2, 'errorName').max(60, 'errorNameLong'),
  phone: z
    .string()
    .transform(normalizePhone)
    .refine((value) => value === '' || /^01[3-9]\d{8}$/.test(value), 'errorPhone'),
  rating: z.coerce.number<string>().int().min(1, 'errorRating').max(5, 'errorRating'),
  text: z.string().trim().min(10, 'errorText').max(1000, 'errorTextLong'),
  website: z.string(),
});
type ReviewInput = z.input<typeof reviewSchema>;
type ReviewValues = z.output<typeof reviewSchema>;
type MessageKey =
  'errorName' | 'errorNameLong' | 'errorPhone' | 'errorRating' | 'errorText' | 'errorTextLong';

const resolver: Resolver<ReviewInput, unknown, ReviewValues> = (values) => {
  const result = reviewSchema.safeParse(values);
  if (result.success) return { values: result.data, errors: {} };
  const errors: FieldErrors<ReviewInput> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (typeof field === 'string' && field in values && !(field in errors)) {
      errors[field as keyof ReviewInput] = { type: issue.code, message: issue.message };
    }
  }
  return { values: {}, errors };
};

const API_FIELDS = new Set(['name', 'phone', 'rating', 'text']);
const API_MESSAGES: Record<string, MessageKey> = {
  name: 'errorName',
  phone: 'errorPhone',
  rating: 'errorRating',
  text: 'errorText',
};

const EMPTY: ReviewInput = { name: '', phone: '', rating: '', text: '', website: '' };

export function ReviewForm() {
  const t = useTranslations('reviews');
  const [sent, setSent] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ReviewInput, unknown, ReviewValues>({ resolver, defaultValues: EMPTY });

  const message = (key: string | undefined) => (key ? t(key as MessageKey) : undefined);

  const onSubmit = handleSubmit(async (values) => {
    setFailure(null);
    const { error, response } = await browserApi.POST('/api/v1/reviews', {
      body: {
        name: values.name,
        rating: values.rating,
        text: values.text,
        ...(values.phone ? { phone: values.phone } : {}),
        ...(values.website ? { website: values.website } : {}),
      },
    });
    if (response.ok) {
      setSent(true);
      reset(EMPTY);
      return;
    }
    if (response.status === 429) {
      setFailure(t('errorTooMany'));
      return;
    }
    if (
      isApiErrorBody(error) &&
      error.code === 'VALIDATION_FAILED' &&
      Array.isArray(error.details)
    ) {
      let shown = false;
      for (const detail of error.details as unknown[]) {
        const path = (detail as { path?: unknown }).path;
        const field =
          typeof path === 'string' ? path : Array.isArray(path) ? String(path[0]) : null;
        if (field && API_FIELDS.has(field)) {
          setError(field as keyof ReviewInput, { message: API_MESSAGES[field] });
          shown = true;
        }
      }
      if (shown) return;
    }
    const requestId = isApiErrorBody(error) ? error.requestId : undefined;
    setFailure(requestId ? `${t('errorGeneric')} (${requestId})` : t('errorGeneric'));
  });

  if (sent) {
    return (
      <div
        role="status"
        className="flex flex-col items-start gap-3 rounded-md border border-leaf-200 bg-leaf-50 p-6"
      >
        <CheckCircleIcon aria-hidden weight="duotone" className="size-10 text-success" />
        <p className="text-xl font-semibold text-ink">{t('pendingTitle')}</p>
        <p className="text-ink">{t('pendingBody')}</p>
        <Button
          variant="secondary"
          onClick={() => {
            setSent(false);
          }}
        >
          {t('writeAnother')}
        </Button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-5">
      <Input
        label={t('name')}
        autoComplete="name"
        error={message(errors.name?.message)}
        {...register('name')}
      />
      <Input
        label={t('phone')}
        hint={t('phoneHint')}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        error={message(errors.phone?.message)}
        {...register('phone')}
      />
      <fieldset aria-describedby={errors.rating ? 'rating-error' : undefined}>
        <legend className="text-sm font-semibold text-ink">{t('rating')}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {[5, 4, 3, 2, 1].map((rating) => (
            <label
              key={rating}
              className={cn(
                'inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-sm border border-line-strong bg-surface px-3',
                'has-checked:border-primary has-checked:bg-tint has-focus-visible:outline-3 has-focus-visible:outline-focus',
              )}
            >
              <input
                type="radio"
                value={String(rating)}
                className="sr-only"
                {...register('rating')}
              />
              <StarIcon aria-hidden weight="fill" className="size-4 text-accent" />
              <span className="text-sm font-semibold">{t('ratingOption', { rating })}</span>
            </label>
          ))}
        </div>
        {errors.rating ? (
          <p id="rating-error" className="mt-1.5 text-sm font-medium text-danger">
            {message(errors.rating.message)}
          </p>
        ) : null}
      </fieldset>
      <Textarea
        label={t('text')}
        hint={t('textHint')}
        rows={5}
        error={message(errors.text?.message)}
        {...register('text')}
      />
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          {t('website')}
          <input type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
        </label>
      </div>
      {failure ? (
        <p role="alert" className="rounded-sm bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {failure}
        </p>
      ) : null}
      <Button type="submit" size="lg" disabled={isSubmitting} className="self-start">
        {isSubmitting ? t('submitting') : t('submit')}
      </Button>
    </form>
  );
}
