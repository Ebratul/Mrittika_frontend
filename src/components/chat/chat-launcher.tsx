'use client';

import { ChatCircleDotsIcon, XIcon } from '@phosphor-icons/react/ssr';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import { useCallback, useRef, useState } from 'react';

// Loaded on the first click: most visits never open the chat.
const ChatPanel = dynamic(() => import('./chat-panel').then((module) => module.ChatPanel), {
  ssr: false,
});

const PANEL_ID = 'chat-panel';

/** The chat button; its conversation stays while the visitor moves between pages. */
export function ChatLauncher({ className }: { className: string }) {
  const t = useTranslations('chat');
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  const label = t(open ? 'close' : 'open');
  const Glyph = open ? XIcon : ChatCircleDotsIcon;

  const close = useCallback(() => {
    setOpen(false);
    button.current?.focus();
  }, []);

  return (
    <>
      {used ? <ChatPanel id={PANEL_ID} open={open} onClose={close} /> : null}
      <button
        ref={button}
        type="button"
        aria-label={label}
        title={label}
        aria-expanded={open}
        aria-controls={used ? PANEL_ID : undefined}
        onClick={() => {
          setUsed(true);
          setOpen((before) => !before);
        }}
        className={className}
      >
        <Glyph aria-hidden weight="duotone" className="size-7" />
      </button>
    </>
  );
}
