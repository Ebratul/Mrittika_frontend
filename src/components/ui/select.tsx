'use client';

import { CaretDownIcon } from '@phosphor-icons/react/ssr';
import { type SelectHTMLAttributes, useId } from 'react';

import { controlClasses, describedBy, Field, type FieldProps } from './field';

interface SelectProps extends FieldProps, Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id'> {
  options: readonly { value: string; label: string }[];
  placeholder?: string;
}

/** A native select: the phone's own picker is easier to use than any custom list. */
export function Select({
  label,
  hint,
  error,
  options,
  placeholder,
  className,
  ...props
}: SelectProps) {
  const id = useId();
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <div className="relative">
        <select
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, { hint, error })}
          className={controlClasses(
            Boolean(error),
            `min-h-11 appearance-none pr-10 ${className ?? ''}`,
          )}
          {...props}
        >
          {placeholder ? <option value="">{placeholder}</option> : null}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <CaretDownIcon
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-muted"
        />
      </div>
    </Field>
  );
}
