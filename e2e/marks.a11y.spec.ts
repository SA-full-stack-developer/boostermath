import { AxeBuilder } from '@axe-core/playwright';
import { Page, expect, test } from '@playwright/test';
import { chooseLanguage } from './support/nav';
import { flipCard, unflipCard } from './support/card';

const RULES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const PIXEL = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
const POKEMON_30 = '/juegos/pokemon/30-aniversario/';
const ETB = 'ETB 9 sobres';
const MINI = 'Minilata 2 sobres';
const EXPANSION = 'Celebración 30.º Aniversario (30th Celebration)';
const KEY = 'boostermath.v2.expansion.30-aniversario';
const MARKED = {
  '30-aniversario/etb-9-sobres': { isFavorite: true, priority: 1, isWished: true },
  '30-aniversario/minilata-2-sobres': { isFavorite: true, isWished: true, isObtained: true },
};
const VIEWS = [
  { path: '/favorites', title: 'Favoritos' },
  { path: '/wishlist', title: 'Wishlist' },
  { path: '/obtained', title: 'Obtenidos' },
];

const open = async (page: Page, path: string, products: object = MARKED, width = 360) => {
  await page.route(
    (url) => url.hostname !== 'localhost',
    (route) => route.fulfill({ contentType: 'image/gif', body: PIXEL }),
  );
  await page.addInitScript(
    ([key, data]) => {
      if (!localStorage.length) localStorage.setItem(key as string, JSON.stringify({ v: 1, data }));
    },
    [KEY, { seedRevision: 1, seedKeys: [], findings: [], rates: {}, products }],
  );
  await page.setViewportSize({ width, height: 740 });
  await page.goto(path);
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  await page.waitForLoadState('networkidle');
};
const audit = async (page: Page, width = 360) => {
  const { violations } = await new AxeBuilder({ page }).withTags(RULES).analyze();
  expect(violations).toEqual([]);
  const scroll = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scroll).toBeLessThanOrEqual(width);
};
const mark = (page: Page, name: string, isPressed: boolean, product = ETB) =>
  page.getByRole('button', { name: `${name} ${product}`, exact: true, pressed: isPressed });
const priority = (page: Page, label = 'Prioridad', product = ETB) =>
  page.getByRole('textbox', { name: `${label} ${product}`, exact: true });
const header = (page: Page, name: string) =>
  page.getByRole('banner').getByRole('link', { name, exact: true });
const heading = (page: Page, name: string, level = 1) =>
  page.getByRole('heading', { level, name, exact: true });
const english = (page: Page) => chooseLanguage(page, 'en');

for (const width of [360, 1280]) {
  test(`AC20c AC20d an expansion with marks passes the audit at ${width} px`, async ({ page }) => {
    await open(page, POKEMON_30, MARKED, width);
    await expect(heading(page, 'Obtenidos', 2)).toBeVisible();
    await expect(mark(page, 'Favorito', true)).toBeVisible();
    await audit(page, width);
  });

  for (const { path, title } of VIEWS) {
    test(`AC20c AC20d ${title} with cards passes the audit at ${width} px`, async ({ page }) => {
      await open(page, path, MARKED, width);
      await expect(heading(page, title)).toBeVisible();
      await expect(page.getByRole('heading', { name: MINI, exact: true })).toBeVisible();
      await audit(page, width);
    });
  }
}

for (const { path, title } of VIEWS) {
  test(`AC20c AC20d the empty ${title} passes the audit at 360 px`, async ({ page }) => {
    await open(page, path, {});
    await expect(page.getByRole('main').getByText(/^(No tienes|Todavía no)/)).toBeVisible();
    await audit(page);
  });
}

test('AC20c AC20d the priority error passes the audit at 360 px', async ({ page }) => {
  await open(page, '/favorites');
  await flipCard(page, ETB);
  await priority(page).fill('0');
  await priority(page).press('Enter');
  await expect(priority(page)).toHaveAttribute('aria-invalid', 'true');
  await audit(page);
});

test('AC20a AC20b marks and priority work with the keyboard on an expansion', async ({ page }) => {
  await open(page, POKEMON_30, {});
  await mark(page, 'Favorito', false).focus();
  await page.keyboard.press('Space');
  await expect(mark(page, 'Favorito', true)).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(mark(page, 'Wishlist', false)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(mark(page, 'Wishlist', true)).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(mark(page, 'Obtenido', false)).toBeFocused();
  await flipCard(page, ETB);
  await priority(page).focus();
  await expect(priority(page)).toBeFocused();
  await page.keyboard.type('4');
  await page.keyboard.press('Enter');
  await unflipCard(page, ETB);
  await mark(page, 'Obtenido', false).focus();
  await page.keyboard.press('Space');
  await expect(heading(page, 'Obtenidos', 2)).toBeVisible();
  await expect(mark(page, 'Obtenido', true)).toBeFocused();
  await expect(priority(page)).toHaveValue('4');
  await page.keyboard.press('Space');
  await expect(heading(page, 'Obtenidos', 2)).toHaveCount(0);
  await expect(mark(page, 'Obtenido', false)).toBeFocused();
});

test('AC20a the views open and are used with the keyboard', async ({ page }) => {
  await open(page, '/');
  for (const { path, title } of VIEWS) {
    await header(page, title).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(heading(page, title)).toBeVisible();
  }
  await header(page, 'Favoritos').focus();
  await page.keyboard.press('Enter');
  await flipCard(page, ETB);
  await priority(page).focus();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('3');
  await page.keyboard.press('Enter');
  await expect(priority(page)).toHaveValue('3');
  await unflipCard(page, ETB);
  await mark(page, 'Favorito', true).focus();
  await page.keyboard.press('Space');
  await expect(heading(page, ETB, 2)).toHaveCount(0);
  await expect(
    page
      .getByRole('main')
      .getByRole('status')
      .filter({ hasText: /^\s*1 producto\s*$/ }),
  ).toBeFocused();
});

test('AC19 a view changes language without reloading and keeps the names', async ({ page }) => {
  await open(page, '/wishlist');
  await page.evaluate(() => document.body.setAttribute('data-same-page', ''));
  await english(page);
  await expect(page.locator('body[data-same-page]')).toBeAttached();
  await expect(page).toHaveTitle('Wishlist | BoosterMath');
  await expect(page.getByRole('navigation', { name: 'Main', exact: true })).toBeVisible();
  for (const name of ['Favorites', 'Wishlist', 'Obtained'])
    await expect(header(page, name)).toBeVisible();
  for (const name of ['Favorite', 'Wishlist', 'Obtained'])
    await expect(page.getByRole('button', { name: `${name} ${ETB}`, exact: true })).toHaveAttribute(
      'aria-pressed',
      /true|false/,
    );
  await expect(priority(page, 'Priority')).toHaveValue('1');
  await expect(heading(page, `Pokémon · ${EXPANSION}`, 2)).toBeVisible();
  await expect(heading(page, ETB, 3)).toBeVisible();
  await header(page, 'Favorites').click();
  await expect(heading(page, 'Favorites')).toBeVisible();
  await expect(page).toHaveTitle('Favorites | BoosterMath');
});

test('AC19 the empty views and the sheet title follow the language', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, '/obtained', {});
  await expect(page.getByText('Todavía no tienes productos obtenidos.')).toBeVisible();
  await english(page);
  await expect(heading(page, 'Obtained')).toBeVisible();
  await expect(page).toHaveTitle('Obtained | BoosterMath');
  await expect(page.getByText('You have no obtained products yet.')).toBeVisible();
  await header(page, 'Favorites').click();
  await expect(page.getByText('You have no favorites.')).toBeVisible();
  await header(page, 'Wishlist').click();
  await expect(page.getByText('Your wishlist is empty.')).toBeVisible();
  await page.getByRole('banner').getByRole('link', { name: 'BoosterMath' }).click();
  await page.locator('a[href="/juegos/pokemon"]').first().click();
  await page.locator('a[href="/juegos/pokemon/30-aniversario"]').click();
  await page.getByRole('button', { name: `Obtained ${ETB}`, exact: true }).click();
  await expect(heading(page, 'Obtained', 2)).toBeVisible();
});

test('AC19 the warnings on a view follow the language', async ({ page }) => {
  await open(page, '/favorites');
  await flipCard(page, ETB);
  await priority(page).fill('0');
  await priority(page).press('Enter');
  await expect(page.getByText('Escribe un número entero igual o mayor que 1.')).toBeVisible();
  const card = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('heading', { name: ETB, exact: true }) });
  await unflipCard(page, ETB);
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError');
    };
  });
  await mark(page, 'Wishlist', true).click();
  await expect(page.getByText('No se ha podido guardar.', { exact: false })).toBeVisible();
  await flipCard(page, ETB);
  await card.getByRole('checkbox').click();
  await expect(page.getByText('Parte de tus cambios no se pueden guardar')).toBeVisible();
  await english(page);
  await expect(page.getByText('Enter a whole number of 1 or more.')).toBeVisible();
  await expect(page.getByText('It could not be saved.', { exact: false })).toBeVisible();
  await expect(page.getByText('Some of your changes cannot be saved')).toBeVisible();
});
