import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: process.env.EXPLORER_BASE_URL || 'http://127.0.0.1:4321',
    // An authenticated preview cookie is transient; never persist it in traces.
    trace: process.env.EXPLORER_PREVIEW_COOKIE ? 'off' : 'retain-on-failure',
    extraHTTPHeaders: process.env.EXPLORER_PREVIEW_COOKIE ? { Cookie: process.env.EXPLORER_PREVIEW_COOKIE } : undefined,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1600, height: 1000 } } },
    { name: 'mobile', use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium' } },
  ],
  webServer: process.env.EXPLORER_BASE_URL ? undefined : {
    command: 'npm run preview -- --host 127.0.0.1',
    url: 'http://127.0.0.1:4321',
    reuseExistingServer: !process.env.CI,
  },
});
