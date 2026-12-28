import { defineConfig, devices } from '@playwright/test';

// `npm run e2e` builds first, then this serves dist/ exactly as a phone would get it.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  reporter: 'list',
  use: { baseURL: 'http://localhost:4173', trace: 'retain-on-failure' },
  webServer: { command: 'npm run preview', url: 'http://localhost:4173', reuseExistingServer: true },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'iphone', use: { ...devices['iPhone 13'] } }, // Safari's engine, at the height Safari leaves a page (390×664)
  ],
});
