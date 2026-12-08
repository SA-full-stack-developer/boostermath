import { Page, expect, test } from '@playwright/test';

const KEY = 'boostermath.v2.language';

const open = async (page: Page) => {
  await page.goto('/');
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
};
const choose = (page: Page, language: string) => page.locator(`button[lang="${language}"]`).click();
const expectLanguage = (page: Page, language: string) =>
  expect(page.locator('html')).toHaveAttribute('lang', language);

test('AC8 AC9 shares the language between tabs without writing it again', async ({ context }) => {
  const first = await context.newPage();
  const second = await context.newPage();
  await second.addInitScript(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      document.documentElement.setAttribute('data-wrote', key);
      write.call(this, key, value);
    };
  });
  await open(first);
  await open(second);
  await choose(first, 'en');
  await expectLanguage(second, 'en');
  await expect(second.getByRole('main')).toContainText('Find out the real price');
  await second.evaluate(() =>
    addEventListener('storage', () =>
      requestAnimationFrame(() => document.documentElement.setAttribute('data-notified', 'yes')),
    ),
  );
  await first.evaluate((key) => localStorage.setItem(key, 'damaged'), KEY);
  await expect(second.locator('html')).toHaveAttribute('data-notified', 'yes');
  await expectLanguage(second, 'en');
  await first.evaluate(() => localStorage.clear());
  await expectLanguage(second, 'es');
  await expect(second.locator('html')).not.toHaveAttribute('data-wrote');
});

test('AC10 AC11 keeps the current language and the data of the old app', async ({ page }) => {
  const old = {
    'boostermath.v1.meta': '{"cur":"x","custom":[]}',
    'boostermath.v1.cal': '{"mine":[],"hidden":[]}',
    'boostermath.v1.s.x': 'damaged',
  };
  await page.addInitScript(
    ({ key, data }) => {
      if (localStorage.length) return;
      for (const [name, text] of Object.entries(data)) localStorage.setItem(name, text);
      localStorage.setItem(key, 'en');
    },
    { key: KEY, data: old },
  );
  await open(page);
  await expectLanguage(page, 'en');
  await choose(page, 'es');
  await expectLanguage(page, 'es');
  expect(await page.evaluate(() => ({ ...localStorage }))).toEqual({
    ...old,
    [KEY]: '{"v":1,"data":"es"}',
  });
});
