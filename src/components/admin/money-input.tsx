'use client';

import { useLocale } from 'next-intl';
import { useId, useState } from 'react';

import { controlClasses, describedBy, Field, type FieldProps } from '@/components/ui/field';
import type { Locale } from '@/i18n/routing';
import { paisaToInput, parseTakaInput } from '@/lib/admin/money';
import { formatTaka } from '@/lib/format';

export interface MoneyInputProps extends FieldProps {
  /** Integer paisa, or null when empty. Send it to the API with `fromPaisa`. */
  value: number | null;
  /** Called with paisa, null when cleared, or NaN while the text is not an amount. */
  onChange: (paisa: number | null) => void;
  onBlur?: () => void;
  name?: string;
  required?: boolean;
  disabled?: boolean;
}

/**
 * A taka amount. Accepts Bangla or ASCII digits, commas and up to two decimals; the value is integer paisa so no
 * float ever reaches a sum. The formatted amount is read back under the field.
 */
export function MoneyInput({
  label,
  hint,
  error,
  value,
  onChange,
  onBlur,
  name,
  required,
  disabled,
}: MoneyInputProps) {
  const id = useId();
  const locale = useLocale() as Locale;
  const [text, setText] = useState(() => paisaToInput(value));
  const [shown, setShown] = useState(value);
  // The form reset or loaded a new value: show it, unless it is what the typed text already means.
  if (!Object.is(value, shown)) {
    setShown(value);
    if (value === null || !Number.isNaN(value)) setText(paisaToInput(value));
  }
  const readBack =
    value !== null && !Number.isNaN(value) && !error ? formatTaka(value, locale) : undefined;
  return (
    <Field id={id} label={label} hint={readBack ?? hint} error={error}>
      <div className="relative">
        <span
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-semibold text-ink-muted"
        >
          ৳
        </span>
        <input
          id={id}
          name={name}
          inputMode="decimal"
          autoComplete="off"
          required={required}
          disabled={disabled}
          value={text}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, { hint: readBack ?? hint, error })}
          onChange={(event) => {
            const next = event.target.value;
            setText(next);
            const paisa = parseTakaInput(next);
            setShown(paisa);
            onChange(paisa);
          }}
          onBlur={onBlur}
          className={controlClasses(Boolean(error), 'min-h-11 pl-8 tabular')}
        />
      </div>
    </Field>
  );
}
