'use client';

import { PaperPlaneRightIcon, XIcon } from '@phosphor-icons/react/ssr';
import { useMutation } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { type SubmitEvent, useEffect, useRef, useState } from 'react';

import { IconButton } from '@/components/ui/icon-button';
import type { Locale } from '@/i18n/routing';
import { browserApi } from '@/lib/api/browser';
import { ApiError, unwrap } from '@/lib/api/errors';
import { type ChatMessage, historyOf, MAX_MESSAGE_LENGTH } from '@/lib/chat';
import { cn } from '@/lib/cn';

import { ChatProducts } from './chat-products';
import { ChatText } from './chat-text';

const SUGGESTIONS = ['today', 'budget', 'delivery', 'event'] as const;

interface ChatPanelProps {
  id: string;
  open: boolean;
  onClose: () => void;
}

export function ChatPanel({ id, open, onClose }: ChatPanelProps) {
  const t = useTranslations('chat');
  const locale = useLocale() as Locale;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const question = useRef<HTMLDivElement>(null);

  const send = useMutation({
    mutationFn: async (body: { message: string; history: ReturnType<typeof historyOf> }) =>
      unwrap(
        await browserApi.POST('/api/v1/chat', {
          body: { ...body, locale },
        }),
      ),
    onMutate: ({ message }) => {
      setMessages((before) => [...before, { role: 'user', content: message, products: [] }]);
    },
    onSuccess: ({ reply, products }) => {
      setMessages((before) => [...before, { role: 'assistant', content: reply, products }]);
    },
    onError: (error) => {
      const busy = error instanceof ApiError && error.status === 429;
      setMessages((before) => [
        ...before,
        { role: 'error', content: t(busy ? 'busy' : 'failed'), products: [] },
      ]);
    },
  });

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);
  useEffect(() => {
    // The latest question goes to the top, so a long answer is read from its first line.
    if (log.current && question.current)
      log.current.scrollTop = question.current.offsetTop - log.current.offsetTop;
  }, [messages, send.isPending, open]);

  function ask(text: string) {
    const message = text.trim();
    if (!message || send.isPending) return;
    setDraft('');
    send.mutate({ message, history: historyOf(messages) });
    input.current?.focus();
  }

  return (
    <section
      id={id}
      role="dialog"
      aria-label={t('title')}
      hidden={!open}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose();
      }}
      className={cn(
        'fixed inset-x-3 bottom-3 z-30 h-[min(36rem,calc(100dvh-1.5rem))] flex-col overflow-hidden rounded-md border border-line bg-surface shadow-overlay',
        'sm:inset-x-auto sm:right-24 sm:bottom-6 sm:h-[min(36rem,calc(100dvh-3rem))] sm:w-96',
        open && 'flex',
      )}
    >
      <header className="flex items-center justify-between gap-2 bg-primary py-1.5 pr-1.5 pl-4 text-on-primary">
        <div>
          <h2 className="text-base font-semibold">{t('title')}</h2>
          <p className="text-sm">{t('subtitle')}</p>
        </div>
        <IconButton
          label={t('close')}
          icon={<XIcon aria-hidden className="size-5" />}
          onClick={onClose}
          className="text-on-primary"
        />
      </header>

      <div
        ref={log}
        role="log"
        aria-label={t('log')}
        aria-busy={send.isPending}
        tabIndex={0}
        className="flex flex-1 flex-col gap-3 overflow-y-auto p-4"
      >
        <Bubble role="assistant">{t('greeting')}</Bubble>
        {messages.length === 0 ? (
          <ul className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((key) => (
              <li key={key}>
                <button
                  type="button"
                  onClick={() => {
                    ask(t(`suggestions.${key}`));
                  }}
                  className="min-h-9 rounded-full border border-line-strong px-3 py-1 text-left text-sm text-ink transition-colors hover:border-primary hover:text-primary"
                >
                  {t(`suggestions.${key}`)}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        {messages.map((message, index) => (
          // The list only grows, so the position identifies a message.
          <div
            key={index}
            ref={message.role === 'user' ? question : undefined}
            className="flex flex-col gap-2"
          >
            <Bubble role={message.role}>
              <ChatText text={message.content} />
            </Bubble>
            <ChatProducts products={message.products} />
          </div>
        ))}
        {send.isPending ? (
          <Bubble role="assistant">
            <span className="text-ink-muted">{t('thinking')}</span>
          </Bubble>
        ) : null}
      </div>

      <form
        onSubmit={(event: SubmitEvent<HTMLFormElement>) => {
          event.preventDefault();
          ask(draft);
        }}
        className="flex gap-2 border-t border-line p-3"
      >
        <input
          ref={input}
          value={draft}
          maxLength={MAX_MESSAGE_LENGTH}
          aria-label={t('placeholder')}
          placeholder={t('placeholder')}
          autoComplete="off"
          enterKeyHint="send"
          onChange={(event) => {
            setDraft(event.target.value);
          }}
          className="min-h-11 min-w-0 flex-1 rounded-sm border border-line-strong bg-surface px-3 text-base text-ink placeholder:text-ink-muted focus-visible:border-primary"
        />
        <IconButton
          type="submit"
          label={t('send')}
          icon={<PaperPlaneRightIcon aria-hidden weight="fill" className="size-5" />}
          disabled={send.isPending || draft.trim() === ''}
          className="bg-primary text-on-primary hover:bg-primary-hover hover:text-on-primary"
        />
      </form>
    </section>
  );
}

function Bubble({ role, children }: { role: ChatMessage['role']; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        'max-w-[85%] rounded-md px-3 py-2 text-sm break-words whitespace-pre-line',
        role === 'user' && 'self-end bg-primary text-on-primary',
        role === 'assistant' && 'self-start bg-tint text-ink',
        role === 'error' && 'self-start border border-danger text-danger',
      )}
    >
      {children}
    </div>
  );
}
