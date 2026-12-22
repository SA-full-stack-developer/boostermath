import { AxeBuilder } from '@axe-core/playwright';
import { Page, expect, test as base } from '@playwright/test';

const RULES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

export const ownListTest = (file: string, catalog: object[]) =>
  base.extend<{ errors: string[] }>({
    errors: [
      async ({ page }, use) => {
        const errors: string[] = [];
        page.on('pageerror', (error) => errors.push(error.message));
        await page.route(file, (route) => route.fulfill({ json: catalog }));
        await use(errors);
        expect(errors).toEqual([]);
      },
      { auto: true },
    ],
  });

export const seed = (page: Page, key: string, data: object) =>
  page.addInitScript(
    ([name, value]) => {
      if (!localStorage.length)
        localStorage.setItem(name as string, JSON.stringify({ v: 1, data: value }));
    },
    [key, { mine: [], hidden: [], ...data }],
  );

export const stored = async (page: Page, key: string) =>
  JSON.parse((await page.evaluate((name) => localStorage.getItem(name), key)) ?? '{}').data;

export const breakStorage = (page: Page) =>
  page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError');
    };
  });

export const rows = (page: Page) => page.getByRole('main').getByRole('listitem');
export const heading = (page: Page) => page.getByRole('heading', { level: 1 });
export const dialog = (page: Page) => page.getByRole('dialog');
export const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

export const field = (page: Page, name: string) =>
  dialog(page).getByRole('textbox', { name, exact: true });

export const audit = async (page: Page, width = 360) => {
  const { violations } = await new AxeBuilder({ page }).withTags(RULES).analyze();
  expect(violations).toEqual([]);
  const scroll = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scroll).toBeLessThanOrEqual(width);
};
