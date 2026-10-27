import { createServer } from 'node:http';

import { getResponse } from 'msw';

import { publicHandlers } from '../tests/msw/handlers.ts';

/**
 * The API for CI's Playwright run: the same MSW handlers the component tests use, served over HTTP so the Next
 * server (build and runtime) and the browser can both reach it.
 */
const port = Number(process.env.MOCK_API_PORT ?? '4010');
const origin = `http://localhost:${String(port)}`;
const handlers = publicHandlers(origin);

const cors = {
  'Access-Control-Allow-Origin': process.env.MOCK_API_ALLOW_ORIGIN ?? 'http://localhost:3000',
  'Access-Control-Allow-Credentials': 'true',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
};

createServer((incoming, outgoing) => {
  void (async () => {
    if (incoming.method === 'OPTIONS') {
      outgoing.writeHead(204, cors).end();
      return;
    }
    const chunks: Buffer[] = [];
    for await (const chunk of incoming) chunks.push(chunk as Buffer);
    const body = chunks.length > 0 ? Buffer.concat(chunks) : undefined;
    const request = new Request(new URL(incoming.url ?? '/', origin), {
      method: incoming.method,
      headers: { 'Content-Type': incoming.headers['content-type'] ?? 'application/json' },
      body,
    });
    const response = await getResponse(handlers, request);
    if (!response) {
      outgoing.writeHead(404, { ...cors, 'Content-Type': 'application/json' });
      outgoing.end(
        JSON.stringify({ statusCode: 404, code: 'NOT_FOUND', message: 'No mock', details: null }),
      );
      return;
    }
    outgoing.writeHead(response.status, { ...Object.fromEntries(response.headers), ...cors });
    outgoing.end(Buffer.from(await response.arrayBuffer()));
  })();
}).listen(port, () => {
  console.log(`mock API on ${origin}`);
});
