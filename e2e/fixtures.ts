import { test as base, expect, type Page } from '@playwright/test';

/** Open the app at a hash route with automatic delays off (`pace: 1` = as players see it); `debug` turns the debug bar on. */
export async function open(page: Page, hash = '', opts: { debug?: boolean; pace?: number; save?: Record<string, unknown> } = {}) {
  await page.addInitScript(
    data => {
      if (!localStorage.getItem('dailydeal.v1')) localStorage.setItem('dailydeal.v1', JSON.stringify(data));
    },
    { pace: opts.pace ?? 0, debug: !!opts.debug, saves: opts.save ?? {} },
  );
  await page.goto('/' + hash);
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
