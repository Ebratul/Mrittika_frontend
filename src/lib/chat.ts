import type { paths } from '@/lib/api/schema';

import { Routes } from './routes';

type ChatPath = paths['/api/v1/chat']['post'];
export type ChatProduct =
  ChatPath['responses'][200]['content']['application/json']['products'][number];

export interface ChatMessage {
  /** `error` is shown to the visitor only and never sent back as history. */
  role: 'user' | 'assistant' | 'error';
  content: string;
  products: ChatProduct[];
}

// The API's limits (chatRequestSchema in the backend).
export const MAX_MESSAGE_LENGTH = 500;
const MAX_TURNS = 10;
const MAX_TURN_LENGTH = 2000;

/** The latest turns, so follow-up questions make sense to the assistant. */
export function historyOf(messages: readonly ChatMessage[]) {
  return messages
    .flatMap(({ role, content }) =>
      role === 'error' ? [] : [{ role, content: content.slice(0, MAX_TURN_LENGTH) }],
    )
    .slice(-MAX_TURNS);
}

const SITE_PATHS = [
  Routes.shop,
  Routes.checkout,
  Routes.track,
  Routes.programMenu,
  Routes.setMenu,
  '/contact',
];
const SITE_PATH = new RegExp(`(?<![\\w/.])(${SITE_PATHS.join('|')})(?![\\w/-])`);

/** Splits a reply around paths such as /shop; anything else, full URLs included, stays text. */
export function splitSitePaths(text: string): { text: string; path?: string }[] {
  return text
    .split(SITE_PATH)
    .filter((part) => part !== '')
    .map((part) => (SITE_PATHS.includes(part) ? { text: part, path: part } : { text: part }));
}
