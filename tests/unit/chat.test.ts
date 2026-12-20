import { describe, expect, it } from 'vitest';

import { type ChatMessage, historyOf, splitSitePaths } from '@/lib/chat';

describe('splitSitePaths', () => {
  it('links only whole paths of this site', () => {
    expect(splitSitePaths('See /shop, or /set-menu.')).toEqual([
      { text: 'See ' },
      { text: '/shop', path: '/shop' },
      { text: ', or ' },
      { text: '/set-menu', path: '/set-menu' },
      { text: '.' },
    ]);
    for (const text of ['https://evil.example/shop', '/shopping', '//shop', '/shop/../admin'])
      expect(splitSitePaths(text)).toEqual([{ text }]);
  });
});

describe('historyOf', () => {
  it('sends the last ten turns, without errors', () => {
    const messages = Array.from({ length: 14 }, (_, index): ChatMessage => ({
      role: index === 13 ? 'error' : index % 2 === 0 ? 'user' : 'assistant',
      content: String(index).repeat(index === 12 ? 3000 : 1),
      products: [],
    }));
    const history = historyOf(messages);
    expect(history).toHaveLength(10);
    expect(history.at(0)).toEqual({ role: 'assistant', content: '3' });
    expect(history.at(-1)?.content).toHaveLength(2000);
  });
});
