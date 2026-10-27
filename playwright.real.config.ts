import { defineConfig, devices } from '@playwright/test';

// Flows against the local API (backend `pnpm dev` on :4000 with the demo seed). Not run in CI, which uses the
// fixture API (playwright.config.ts).
const port = Number(process.env.E2E_REAL_PORT ?? '3200');
const baseURL = `http://localhost:${String(port)}`;

export default defineConfig({
  testDir: 'e2e/real',
  workers: 1,
  reporter: 'list',
  timeout: 60_000,
  use: { baseURL, trace: 'retain-on-failure', locale: 'bn-BD', timezoneId: 'Asia/Dhaka' },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: {
    command: `pnpm exec next dev -p ${String(port)}`,
    url: `${baseURL}/bn`,
    reuseExistingServer: true,
    timeout: 180_000,
  },
});
