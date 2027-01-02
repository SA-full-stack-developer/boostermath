import { defineConfig, devices } from '@playwright/test';
import { HYDRATION_DIR, HYDRATION_PORT } from './e2e/support/hydration';

export default defineConfig({
  testDir: 'e2e',
  testMatch: /hydration\.spec\.ts/,
  forbidOnly: true,
  fullyParallel: true,
  retries: 0,
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://localhost:${HYDRATION_PORT}`,
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `node tools/preview-server.mjs ${HYDRATION_PORT} ${HYDRATION_DIR}`,
    url: `http://localhost:${HYDRATION_PORT}`,
    reuseExistingServer: false,
  },
});
