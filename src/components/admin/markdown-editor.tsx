'use client';

import {
  LinkSimpleIcon,
  ListBulletsIcon,
  ListNumbersIcon,
  TextBIcon,
  TextHThreeIcon,
  TextItalicIcon,
} from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import { type ReactNode, useId, useRef, useState } from 'react';

import { controlClasses } from '@/components/ui/field';
import { IconButton } from '@/components/ui/icon-button';

import { MarkdownView } from './markdown-view';

interface MarkdownEditorProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

type Wrap = { before: string; after: string } | { line: string };

/**
 * Simple rich text for static pages: a plain textarea with buttons that insert Markdown, and a preview rendered by
 * MarkdownView (no HTML is ever stored or injected).
 */
export function MarkdownEditor({ label, value, onChange, error }: MarkdownEditorProps) {
  const t = useTranslations('adminContent.editor');
  const id = useId();
  const area = useRef<HTMLTextAreaElement>(null);
  const [preview, setPreview] = useState(false);

  function apply(wrap: Wrap) {
    const element = area.current;
    if (!element) return;
    const { selectionStart: start, selectionEnd: end } = element;
    const selected = value.slice(start, end);
    let next: string;
    if ('line' in wrap) {
      const lineStart = value.lastIndexOf('\n', start - 1) + 1;
      next = `${value.slice(0, lineStart)}${wrap.line}${value.slice(lineStart)}`;
    } else {
      next = `${value.slice(0, start)}${wrap.before}${selected || t('sample')}${wrap.after}${value.slice(end)}`;
    }
    onChange(next);
    requestAnimationFrame(() => {
      element.focus();
    });
  }

  const tools: { key: string; icon: ReactNode; wrap: Wrap }[] = [
    {
      key: 'bold',
      icon: <TextBIcon aria-hidden className="size-5" />,
      wrap: { before: '**', after: '**' },
    },
    {
      key: 'italic',
      icon: <TextItalicIcon aria-hidden className="size-5" />,
      wrap: { before: '_', after: '_' },
    },
    {
      key: 'heading',
      icon: <TextHThreeIcon aria-hidden className="size-5" />,
      wrap: { line: '## ' },
    },
    {
      key: 'bullets',
      icon: <ListBulletsIcon aria-hidden className="size-5" />,
      wrap: { line: '- ' },
    },
    {
      key: 'numbers',
      icon: <ListNumbersIcon aria-hidden className="size-5" />,
      wrap: { line: '1. ' },
    },
    {
      key: 'link',
      icon: <LinkSimpleIcon aria-hidden className="size-5" />,
      wrap: { before: '[', after: '](https://)' },
    },
  ];

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-semibold">
          {label}
        </label>
        <button
          type="button"
          aria-pressed={preview}
          onClick={() => {
            setPreview((shown) => !shown);
          }}
          className="min-h-11 rounded-sm px-3 text-sm font-semibold text-ink hover:bg-tint"
        >
          {preview ? t('write') : t('preview')}
        </button>
      </div>
      {preview ? (
        <div className="min-h-64 rounded-sm border border-line bg-rice-50 p-4">
          <MarkdownView source={value} />
        </div>
      ) : (
        <>
          <div
            role="toolbar"
            aria-label={t('toolbar')}
            aria-controls={id}
            className="flex flex-wrap gap-1 rounded-sm border border-line bg-rice-50 p-1"
          >
            {tools.map((tool) => (
              <IconButton
                key={tool.key}
                label={t(`tools.${tool.key}`)}
                icon={tool.icon}
                onClick={() => {
                  apply(tool.wrap);
                }}
              />
            ))}
          </div>
          <textarea
            ref={area}
            id={id}
            rows={14}
            value={value}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : `${id}-hint`}
            onChange={(event) => {
              onChange(event.target.value);
            }}
            className={controlClasses(Boolean(error), 'py-2.5 font-mono text-sm')}
          />
          {error ? (
            <p id={`${id}-error`} className="text-sm font-medium text-danger">
              {error}
            </p>
          ) : (
            <p id={`${id}-hint`} className="text-sm text-ink-muted">
              {t('hint')}
            </p>
          )}
        </>
      )}
    </div>
  );
}
