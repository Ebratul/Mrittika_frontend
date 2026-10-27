import { spawn } from 'node:child_process';

/**
 * Playwright's web server: the mock API first, then a production build and `next start` pointed at it. The
 * order matters because the build prerenders pages with data from the API.
 */
const port = process.env.E2E_PORT ?? '3100';
// Overridable so two worktrees can run their suites side by side; mock-api.ts reads the same variable.
const apiOrigin = `http://localhost:${process.env.MOCK_API_PORT ?? '4010'}`;
const env = {
  ...process.env,
  NEXT_PUBLIC_API_URL: `${apiOrigin}/api/v1`,
  API_URL: `${apiOrigin}/api/v1`,
  NEXT_PUBLIC_SITE_URL: `http://localhost:${port}`,
  MOCK_API_ALLOW_ORIGIN: `http://localhost:${port}`,
};

function run(command: string, args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { env, stdio: 'inherit' });
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${command} ${args.join(' ')} exited with ${String(code)}`));
    });
  });
}

async function waitFor(url: string): Promise<void> {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      // not listening yet
    }
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error(`${url} did not come up`);
}

const mock = spawn('node', ['e2e/mock-api.ts'], { env, stdio: 'inherit' });
process.on('exit', () => mock.kill());
await waitFor(`${apiOrigin}/api/v1/categories`);
await run('pnpm', ['exec', 'next', 'build']);
await run('pnpm', ['exec', 'next', 'start', '--port', port]);
