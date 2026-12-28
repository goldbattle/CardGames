import { defineConfig, devices } from '@playwright/test';

// `npm run e2e` builds first, then this serves dist/ exactly as a phone would get it.
// Two runs at once (a second terminal, or an agent) would trip over each other's dist/ and port, so one of them says:
//   npx vite build --outDir /tmp/x --emptyOutDir && E2E_DIST=/tmp/x E2E_PORT=4180 npx playwright test
const port = process.env.E2E_PORT ?? '4173';
const dist = process.env.E2E_DIST;
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  reporter: 'list',
  outputDir: dist ? dist + '-results' : 'test-results',
  use: { baseURL: `http://localhost:${port}`, trace: 'retain-on-failure' },
  webServer: { command: dist ? `npx vite preview --outDir ${dist} --port ${port} --strictPort --bypass-lock` : 'npm run preview', url: `http://localhost:${port}`, reuseExistingServer: true },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'iphone', use: { ...devices['iPhone 13'] } }, // Safari's engine, at the height Safari leaves a page (390×664)
  ],
});
