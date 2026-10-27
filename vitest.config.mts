import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'tests/**/*.test.{ts,tsx}'],
    css: false,
    env: { NEXT_PUBLIC_MEDIA_BASE_URL: 'http://localhost:9010/mrittika-media' },
    // next-intl imports 'next/navigation' without an extension; inlined, it resolves through Vite.
    server: { deps: { inline: ['next-intl'] } },
  },
});
