import { test as base, expect, type Page } from '@playwright/test';

/** Spider and Pyramid open on a welcome dialog while today's deal is fresh or already solved: Escape closes it, leaving the deal as it is. */
export async function pastWelcome(page: Page) {
  await page.locator('.bar h1').waitFor();
  if (await page.getByTestId('welcome').count()) await page.keyboard.press('Escape');
  await expect(page.locator('dialog')).toHaveCount(0); // it closes a moment after the key: gone before the test goes on
}

/** Open the app at a hash route with automatic delays off (`pace: 1` = as players see it); `debug` turns the debug bar on; `results` are finished dailies from earlier days.
 *  Spider and Pyramid are opened past their welcome dialog, unless `welcome` asks to see it. */
export async function open(page: Page, hash = '', opts: { debug?: boolean; pace?: number; save?: Record<string, unknown>; results?: Record<string, Record<string, number>>; welcome?: boolean } = {}) {
  await page.addInitScript(
    data => {
      if (!localStorage.getItem('dailydeal.v1')) localStorage.setItem('dailydeal.v1', JSON.stringify(data));
    },
    { pace: opts.pace ?? 0, debug: !!opts.debug, saves: opts.save ?? {}, results: opts.results ?? {} },
  );
  await page.goto('/' + hash);
  if (/#\/(spider|pyramid)/.test(hash) && !opts.welcome) await pastWelcome(page);
}

/** A finished bridge lesson opens on its result: Escape closes that, leaving the lesson's last screen. */
export async function pastResult(page: Page) {
  await page.locator('dialog').waitFor();
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog')).toHaveCount(0);
}

/** From a game back to the home screen: ☰ Menu, then Home. */
export async function goHome(page: Page) {
  await page.getByRole('button', { name: 'Menu' }).click();
  await page.waitForTimeout(300); // at a real pace a second tap straight after the first is ignored
  await page.getByRole('button', { name: 'Home' }).click();
}

/** Every test fails if the page throws or logs an error. */
export const test = base.extend<{ noErrors: void }>({
  noErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('console', m => m.type() === 'error' && errors.push(m.text()));
      await use();
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };
