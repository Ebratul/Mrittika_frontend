import { defineConfig, devices } from '@playwright/test';

const ci = Boolean(process.env.CI);
// Not 3000, so a running `pnpm dev` is left alone; the app is built against the fixture API (e2e/serve.ts).
const port = Number(process.env.E2E_PORT ?? '3100');
const baseURL = `http://localhost:${String(port)}`;

export default defineConfig({
  testDir: 'e2e',
  testIgnore: ['real/**'],
  fullyParallel: true,
  // Each worker drives a full browser against one next start; more than two starve it on small machines.
  workers: 2,
  forbidOnly: ci,
  retries: ci ? 1 : 0,
  reporter: ci ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL, trace: 'retain-on-failure', locale: 'bn-BD', timezoneId: 'Asia/Dhaka' },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: 'node e2e/serve.ts',
    url: `${baseURL}/bn`,
    reuseExistingServer: !ci,
    timeout: 240_000,
    env: { E2E_PORT: String(port) },
  },
});
