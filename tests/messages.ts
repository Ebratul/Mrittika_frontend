import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { MESSAGE_FILES } from '@/i18n/messages';
import type { Locale } from '@/i18n/routing';

export type MessageTree = Record<string, unknown>;

export function readMessageFile(locale: Locale, file: string): MessageTree {
  const path = join(process.cwd(), 'messages', locale, `${file}.json`);
  return JSON.parse(readFileSync(path, 'utf8')) as MessageTree;
}

/** The same merged tree the app loads (src/i18n/messages.ts). */
export function readMessages(locale: Locale): MessageTree {
  return Object.assign(
    {},
    ...MESSAGE_FILES.map((file) => readMessageFile(locale, file)),
  ) as MessageTree;
}
