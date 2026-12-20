'use client';

import { EyeIcon, EyeSlashIcon } from '@phosphor-icons/react/ssr';
import { type InputHTMLAttributes, useId, useState } from 'react';

import { controlClasses, describedBy, Field, type FieldProps } from './field';
import { IconButton } from './icon-button';

type PasswordInputProps = FieldProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'type'> & {
    showLabel: string;
    hideLabel: string;
  };

/** A password field with an eye button that shows what was typed. It starts hidden. */
export function PasswordInput({
  label,
  hint,
  error,
  className,
  showLabel,
  hideLabel,
  disabled,
  ...props
}: PasswordInputProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  return (
    <Field id={id} label={label} hint={hint} error={error}>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, { hint, error })}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          disabled={disabled}
          // Edge draws its own eye; ours replaces it.
          className={controlClasses(
            Boolean(error),
            `min-h-11 pr-12 [&::-ms-reveal]:hidden ${className ?? ''}`,
          )}
          {...props}
        />
        <IconButton
          label={visible ? hideLabel : showLabel}
          aria-controls={id}
          disabled={disabled}
          className="absolute inset-y-0 right-0 my-auto text-ink-muted"
          icon={
            visible ? (
              <EyeSlashIcon size={20} aria-hidden="true" />
            ) : (
              <EyeIcon size={20} aria-hidden="true" />
            )
          }
          onClick={() => {
            setVisible((before) => !before);
          }}
        />
      </div>
    </Field>
  );
}
