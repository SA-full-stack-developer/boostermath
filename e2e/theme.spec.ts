import { Page, expect, test } from '@playwright/test';
import { chooseLanguage } from './support/nav';
import { resolvedColors } from './support/visual';

const KEY = 'boostermath.v2.theme';
const DARK = 'rgb(8, 19, 12)';
const LIGHT = 'rgb(238, 243, 238)';
const PAGES = ['/', '/cookies/'];
const CALCULATOR = '/tools';

const seed = (page: Page, text: string) =>
  page.addInitScript(([key, value]) => localStorage.setItem(key, value), [KEY, text]);

const blockAppAndFullStyles = (page: Page) => page.route(/\.(js|css)$/, (route) => route.abort());

const expectBackground = async (page: Page, color: string) => {
  for (const path of PAGES) {
    await page.goto(path);
    await expect(page.locator('body')).toHaveCSS('background-color', color);
  }
};

const toggle = (page: Page, name = 'Tema oscuro') =>
  page.getByRole('button', { name, exact: true });

const open = async (page: Page, path: string) => {
  await page.goto(path);
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  await page.waitForLoadState('networkidle');
};

const stored = (page: Page) => page.evaluate((key) => localStorage.getItem(key), KEY);

const expectTheme = async (page: Page, theme: 'dark' | 'light') => {
  await expect(toggle(page)).toHaveAttribute('aria-pressed', String(theme === 'dark'));
  for (const control of await page.locator('[data-theme-toggle]').all()) {
    await expect(control).toHaveAttribute('aria-pressed', String(theme === 'dark'));
  }
  await expect(page.locator('html')).toHaveCSS('color-scheme', theme);
  await expect(page.locator('body')).toHaveCSS('background-color', theme === 'dark' ? DARK : LIGHT);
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

test('cambia sin recargar, conserva lo escrito y se recuerda', async ({ page }) => {
  await open(page, CALCULATOR);
  const price = page.getByRole('textbox', { name: 'Precio €', exact: true });
  const result = page.getByRole('status').filter({ hasText: '€/sobre' });
  await page.getByRole('button', { name: /^Expansión / }).click();
  await page.getByRole('option', { name: /30\.º Aniversario/ }).click();
  await page.getByRole('textbox', { name: 'Sobres', exact: true }).fill('9');
  await price.fill('67,50');
  await expect(result).toContainText('7,50 €/sobre');
  await expectTheme(page, 'dark');
  await page.evaluate(() => {
    document.body.dataset['visit'] = 'first';
  });
  const url = page.url();

  await toggle(page).click();

  await expectTheme(page, 'light');
  await expect(price).toHaveValue('67,50');
  await expect(result).toContainText('7,50 €/sobre');
  await expect(page.locator('body')).toHaveAttribute('data-visit', 'first');
  expect(page.url()).toBe(url);
  expect(await stored(page)).toBe('{"v":1,"data":"light"}');

  await page.reload();
  await expectTheme(page, 'light');
  await toggle(page).click();
  await expectTheme(page, 'dark');
  expect(await stored(page)).toBe('{"v":1,"data":"dark"}');
});

test('el nombre del control está en inglés con el idioma inglés', async ({ page }) => {
  await open(page, '/');
  await chooseLanguage(page, 'en');
  await expect(toggle(page, 'Dark theme')).toHaveAttribute('aria-pressed', 'true');
});

test('se usa con teclado y el foco sigue visible', async ({ page }) => {
  await open(page, '/');
  for (let step = 0; step < 40; step++) {
    await page.keyboard.press('Tab');
    if (await toggle(page).evaluate((button) => button === document.activeElement)) break;
  }
  for (const [key, theme] of [
    ['Enter', 'light'],
    ['Space', 'dark'],
  ] as const) {
    await expect(toggle(page)).toBeFocused();
    await page.keyboard.press(key);
    await expectTheme(page, theme);
    await expect(toggle(page)).toBeFocused();
    await expect(toggle(page)).toHaveCSS('outline-style', 'solid');
  }
});

test('si no se puede guardar, el tema cambia y se avisa', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError');
    };
  });
  await open(page, '/');
  const notice = page
    .getByRole('status')
    .filter({ hasText: 'No se ha podido guardar el tema en este navegador.' });
  await expect(notice).toHaveCount(0);
  await toggle(page).click();
  await expectTheme(page, 'light');
  await expect(notice).toBeVisible();
});

for (const text of ['{"v":1,"data":"azul"}', 'light']) {
  test(`con el valor guardado ${text}, la app queda en oscuro y deja elegir`, async ({ page }) => {
    await seed(page, text);
    await open(page, '/');
    await expectTheme(page, 'dark');
    await toggle(page).click();
    await expectTheme(page, 'light');
    expect(await stored(page)).toBe('{"v":1,"data":"light"}');
  });
}

for (const { theme, weight, fill } of [
  { theme: 'light', weight: '400', fill: 'surface' },
  { theme: 'dark', weight: '700', fill: 'brand' },
] as const) {
  test(`antes de que llegue la app, el control ya refleja el tema ${theme}`, async ({ page }) => {
    await seed(page, `{"v":1,"data":"${theme}"}`);
    await page.route(/\.js$/, (route) => route.abort());
    for (const path of PAGES) {
      await page.goto(path);
      const { [fill]: background } = await resolvedColors(page, [fill]);
      const toggles = page.locator('[data-theme-toggle]');
      await expect(toggles).toHaveCount(2);
      for (const control of await toggles.all()) {
        await expect(control).toHaveAttribute('aria-pressed', String(theme === 'dark'));
        await expect(control).toHaveCSS('font-weight', weight);
        await expect(control).toHaveCSS('background-color', background);
      }
    }
  });

  test(`el control no cambia de sitio ni de tamaño al llegar la app en ${theme}`, async ({
    page,
  }) => {
    await seed(page, `{"v":1,"data":"${theme}"}`);
    const app = /\.js$/;
    await page.route(app, (route) => route.abort());
    await page.goto('/cookies/');
    await page.waitForLoadState('networkidle');
    const before = await toggle(page).boundingBox();
    await page.unroute(app);
    await open(page, '/cookies/');
    await expectTheme(page, theme);
    expect(await toggle(page).boundingBox()).toEqual(before);
  });
}

test('sin prerender, el control no arrastra un claro que ya no está guardado', async ({ page }) => {
  await seed(page, '{"v":1,"data":"light"}');
  let change: Promise<unknown> | undefined;
  await page.route(/\.js$/, async (route) => {
    change ??= page
      .waitForFunction(() => document.documentElement.style.colorScheme === 'light')
      .then(() => page.evaluate((key) => localStorage.setItem(key, '{"v":1,"data":"dark"}'), KEY));
    await change;
    await route.continue();
  });
  await open(page, '/favorites');
  await expectTheme(page, 'dark');
});

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('las páginas publicadas se ven en oscuro', async ({ page }) => {
    await expectBackground(page, DARK);
    await expect(toggle(page)).toBeHidden();
  });
});
