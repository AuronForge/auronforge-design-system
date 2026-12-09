import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: './tests/consumer',
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: 'http://127.0.0.1:4173', trace: 'retain-on-failure' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } }
  ],
  webServer: { command: 'npm run preview --workspace @auronforge/consumer-react', url: 'http://127.0.0.1:4173', reuseExistingServer: !process.env.CI }
});
