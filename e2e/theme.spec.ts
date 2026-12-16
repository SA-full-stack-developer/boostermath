import { Page, expect, test } from '@playwright/test';

const KEY = 'boostermath.v2.theme';
const DARK = 'rgb(20, 20, 19)';
const LIGHT = 'rgb(255, 255, 255)';
const PAGES = ['/', '/cookies/'];

const seed = (page: Page, text: string) =>
  page.addInitScript(([key, value]) => localStorage.setItem(key, value), [KEY, text]);

const blockAppAndFullStyles = (page: Page) => page.route(/\.(js|css)$/, (route) => route.abort());

const expectBackground = async (page: Page, color: string) => {
  for (const path of PAGES) {
    await page.goto(path);
    await expect(page.locator('body')).toHaveCSS('background-color', color);
  }
};

test.use({ colorScheme: 'light' });

test('sin elección guardada se ve en oscuro aunque el sistema esté en claro', async ({ page }) => {
  await expectBackground(page, DARK);
});

test('el claro guardado se pinta antes de que lleguen la app y el CSS completo', async ({
  page,
}) => {
  await seed(page, '{"v":1,"data":"light"}');
  await blockAppAndFullStyles(page);
  await expectBackground(page, LIGHT);
});

test('sin elección, el oscuro se pinta antes de que lleguen la app y el CSS completo', async ({
  page,
}) => {
  await blockAppAndFullStyles(page);
  await expectBackground(page, DARK);
});

for (const text of ['{"v":1,"data":"azul"}', '{"v":2,"data":"light"}', 'light', 'null']) {
  test(`con el valor guardado ${text} se pinta en oscuro`, async ({ page }) => {
    await seed(page, text);
    await blockAppAndFullStyles(page);
    await expectBackground(page, DARK);
  });
}

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('las páginas publicadas se ven en oscuro', async ({ page }) => {
    await expectBackground(page, DARK);
  });
});
