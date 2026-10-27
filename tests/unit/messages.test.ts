import { describe, expect, it } from 'vitest';

import { MESSAGE_FILES } from '@/i18n/messages';

import { readMessageFile, readMessages } from '../messages';

const bn = readMessages('bn');
const en = readMessages('en');

function keys(value: unknown, prefix = ''): string[] {
  if (typeof value !== 'object' || value === null) return [prefix];
  return Object.entries(value).flatMap(([key, child]) =>
    keys(child, prefix ? `${prefix}.${key}` : key),
  );
}

// ICU arguments ({count}, {phone}); a brace right after a plural selector (=0, one, other) opens a branch.
function placeholders(text: string): string[] {
  return [...text.matchAll(/(?<!(?:=\d+|zero|one|two|few|many|other) )\{(\w+)/g)]
    .map((match) => match[1] ?? '')
    .sort();
}

describe('messages', () => {
  it.each(MESSAGE_FILES)('%s has the same keys in Bangla and English', (file) => {
    expect(keys(readMessageFile('bn', file)).sort()).toEqual(
      keys(readMessageFile('en', file)).sort(),
    );
  });

  it('keep each top-level namespace in one file', () => {
    const owners = MESSAGE_FILES.flatMap((file) => Object.keys(readMessageFile('bn', file)));
    expect(owners.length).toBe(new Set(owners).size);
  });

  it('use the same placeholders in both languages', () => {
    const at = (tree: unknown, path: string) =>
      path.split('.').reduce<unknown>((node, key) => (node as Record<string, unknown>)[key], tree);
    for (const key of keys(bn)) {
      expect(placeholders(String(at(bn, key))), key).toEqual(placeholders(String(at(en, key))));
    }
  });

  it('leave no message empty', () => {
    const at = (tree: unknown, path: string) =>
      path.split('.').reduce<unknown>((node, key) => (node as Record<string, unknown>)[key], tree);
    for (const key of keys(bn)) {
      expect(String(at(bn, key)).trim(), `bn ${key}`).not.toBe('');
      expect(String(at(en, key)).trim(), `en ${key}`).not.toBe('');
    }
  });
});
