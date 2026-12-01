import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  use: {
    baseURL: 'http://127.0.0.1:3000',
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'pnpm start',
    port: 3000,
    reuseExistingServer: true,
    env: {
      NODE_ENV: 'production',
      APP_ORIGIN: 'http://127.0.0.1:3000',
      DATABASE_URL: 'postgresql://unused:unused@127.0.0.1:59999/unused',
    },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});
