import { defineConfig, devices } from '@playwright/test'

// Needs a build first. Starts the chain, API, sign-in and the built site, all empty.
export default defineConfig({
  testDir: 'e2e',
  workers: 1, // one local stack, one shared rate limit
  timeout: 60_000,
  expect: { timeout: 10_000 },
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:3000', trace: 'retain-on-failure' },
  webServer: {
    command: 'npm run dev -- --web=start',
    cwd: '..',
    url: 'http://localhost:3000',
    timeout: 120_000,
    reuseExistingServer: !process.env.CI,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 5000 },
  },
})
