'use client';

import { type TextareaHTMLAttributes, useId } from 'react';

import { controlClasses, describedBy, Field, type FieldProps } from './field';

type TextareaProps = FieldProps & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'>;

export function Textarea({ label, hint, error, className, rows = 3, ...props }: TextareaProps) {
  const id = useId();
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <textarea
        id={id}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, { hint, error })}
        className={controlClasses(Boolean(error), `py-2.5 ${className ?? ''}`)}
        {...props}
      />
    </Field>
  );
}
