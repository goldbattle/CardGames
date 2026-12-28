import { expect, open, test } from './fixtures';

test('installable: manifest, icons and iOS tags are served', async ({ page }) => {
  await open(page);
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  const manifest = await (await page.request.get('/' + href!.replace(/^\.?\//, ''))).json();
  expect(manifest.display).toBe('standalone');
  expect(manifest.icons.map((i: { sizes: string }) => i.sizes)).toEqual(expect.arrayContaining(['192x192', '512x512']));
  for (const icon of [...manifest.icons.map((i: { src: string }) => i.src), 'apple-touch-icon.png'])
    expect((await page.request.get('/' + icon)).ok()).toBe(true);
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveCount(1);
});

test('works offline after the first visit — all three games', async ({ page, context }) => {
  await open(page);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload(); // now served by the service worker
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByTestId('title')).toHaveText('Daily Deal');
  await page.getByTestId('tile-pyramid').click();
  await expect(page.getByTestId('pyramid').locator('.card')).toHaveCount(28);
  await page.goto('/#/spider');
  await expect(page.locator('.col')).toHaveCount(10);
  await page.goto('/#/bridge');
  await expect(page.getByTestId('log')).toContainText(/\w+/);
});
