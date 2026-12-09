import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/storybook',
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report/docs' }]],
  use: { baseURL: 'http://127.0.0.1:6006', trace: 'retain-on-failure' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } }
  ],
  webServer: {
    command: 'npm exec --no -- vite preview --host 127.0.0.1 --port 6006 --strictPort --outDir apps/storybook/storybook-static',
    url: 'http://127.0.0.1:6006',
    reuseExistingServer: !process.env.CI
  }
});
