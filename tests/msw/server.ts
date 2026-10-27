import { setupServer } from 'msw/node';

import { publicHandlers } from './handlers.ts';

/** Matches NEXT_PUBLIC_API_URL's default, which the browser client falls back to in tests. */
export const API_ORIGIN = 'http://localhost:4000';

export const server = setupServer(...publicHandlers(API_ORIGIN));
