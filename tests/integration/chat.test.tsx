import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeAll, describe, expect, it } from 'vitest';

import { ChatPanel } from '@/components/chat/chat-panel';

import { server } from '../msw/server';
import { renderWithProviders } from './render';

const show = () => renderWithProviders(<ChatPanel id="chat" open onClose={() => undefined} />);

// jsdom has no layout, so no scrolling either.
beforeAll(() => {
  Element.prototype.scrollIntoView = () => undefined;
});

describe('ChatPanel', () => {
  it('asks a suggested question and links the dishes in the answer', async () => {
    const user = userEvent.setup();
    show();
    await user.click(screen.getByRole('button', { name: 'আজ কী কী খাবার আছে?' }));
    expect(await screen.findByText(/এখন চিকেন রোস্ট আছে/)).toBeVisible();
    expect(screen.getByRole('link', { name: /চিকেন রোস্ট/ })).toHaveAttribute(
      'href',
      '/bn/product/chicken-roast',
    );
    expect(screen.getByRole('link', { name: '/shop' })).toHaveAttribute('href', '/bn/shop');
  });

  it('sends earlier turns with a follow-up and says when it cannot answer', async () => {
    const bodies: unknown[] = [];
    server.use(
      http.post('*/api/v1/chat', async ({ request }) => {
        bodies.push(await request.json());
        return bodies.length === 1
          ? HttpResponse.json({ reply: '<b>ok</b>', products: [] })
          : HttpResponse.json(
              { statusCode: 503, code: 'SERVICE_UNAVAILABLE', message: 'off', details: null },
              { status: 503 },
            );
      }),
    );
    const user = userEvent.setup();
    show();
    const box = screen.getByRole('textbox', { name: 'আপনার প্রশ্ন লিখুন…' });
    await user.type(box, 'দাম কত?{Enter}');
    // Shown as text, not as markup.
    expect(await screen.findByText('<b>ok</b>')).toBeVisible();
    await user.type(box, 'আর?{Enter}');
    expect(await screen.findByText(/এই মুহূর্তে উত্তর দিতে পারছি না/)).toBeVisible();
    expect(bodies[1]).toMatchObject({
      message: 'আর?',
      history: [
        { role: 'user', content: 'দাম কত?' },
        { role: 'assistant', content: '<b>ok</b>' },
      ],
    });
  });
});
