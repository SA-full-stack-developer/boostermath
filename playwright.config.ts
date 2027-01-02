import { defineConfig, devices } from '@playwright/test';

const PORT = 4300;

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: true,
  fullyParallel: true,
  retries: 0,
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://localhost:${PORT}`,
    serviceWorkers: 'block',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'e2e',
      testIgnore: [/a11y\.spec\.ts/, /perf\.spec\.ts/, /capture\.spec\.ts/, /hydration\.spec\.ts/],
    },
    { name: 'a11y', testMatch: /a11y\.spec\.ts/ },
    { name: 'capture', testMatch: /capture\.spec\.ts/ },
    {
      name: 'perf',
      testMatch: /perf\.spec\.ts/,
      fullyParallel: false,
      workers: 1,
      retries: 0,
      use: { serviceWorkers: 'allow' },
    },
  ],
  webServer: {
    command: `node tools/preview-server.mjs ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
  },
});
