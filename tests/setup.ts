import '@testing-library/jest-dom/vitest';

import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, vi } from 'vitest';

import { nextNavigationMock } from './integration/next-navigation';
import { server } from './msw/server';

vi.mock('next/navigation', () => nextNavigationMock);

// jsdom has <dialog> but not its modal API; the browser behaviour itself is covered by the Playwright tests.
if (typeof HTMLDialogElement !== 'undefined') {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
}

// At import time, not in beforeAll: the API clients keep a reference to fetch when their module loads, and the
// test file's imports load before any hook runs.
server.listen({ onUnhandledFrame: 'error' });

afterEach(() => {
  cleanup();
  server.resetHandlers();
  vi.clearAllMocks();
});

afterAll(() => {
  server.close();
});
