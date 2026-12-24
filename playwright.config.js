import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30000,
  use: {
    baseURL: 'http://127.0.0.1:49179',
    channel: 'chrome',
    headless: true,
  },
  globalSetup: './tests/preview.mjs',
});
