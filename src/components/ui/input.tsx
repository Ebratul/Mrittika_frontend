'use client';

import { type InputHTMLAttributes, useId } from 'react';

import { controlClasses, describedBy, Field, type FieldProps } from './field';

type InputProps = FieldProps & Omit<InputHTMLAttributes<HTMLInputElement>, 'id'>;

export function Input({ label, hint, error, className, ...props }: InputProps) {
  const id = useId();
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, { hint, error })}
        className={controlClasses(Boolean(error), `min-h-11 ${className ?? ''}`)}
        {...props}
      />
    </Field>
  );
}
