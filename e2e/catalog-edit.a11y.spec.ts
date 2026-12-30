import { AxeBuilder } from '@axe-core/playwright';
import { Page, expect, test } from '@playwright/test';
import { chooseLanguage } from './support/nav';

const RULES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const PIXEL = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');

const open = async (page: Page, path: string) => {
  await page.route(
    (url) => url.hostname !== 'localhost',
    (route) => route.fulfill({ contentType: 'image/gif', body: PIXEL }),
  );
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto(path);
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  await page.waitForLoadState('networkidle');
};
const audit = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).withTags(RULES).analyze();
  expect(violations).toEqual([]);
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(360);
};
const dialog = (page: Page) => page.getByRole('dialog');
const OWN_PATH = '/juegos/mio/uno/';
const LIBRARY = {
  games: [{ id: 'mio', name: 'Mi juego', icon: '🔥', image: '' }],
  gameEdits: {},
  hiddenGames: [],
  expansions: [
    {
      id: 'uno',
      gameId: 'mio',
      name: 'Uno',
      query: 'Uno',
      series: '',
      logo: '',
      releases: [],
      ideal: 6,
      max: 7.5,
      rates: {},
    },
  ],
  expansionEdits: {},
  game: '',
  expansion: '',
  lastExpansions: {},
  recentExpansions: [],
};
const openOwn = async (page: Page) => {
  await page.addInitScript((data) => {
    localStorage.setItem('boostermath.v2.library', JSON.stringify({ v: 1, data }));
  }, LIBRARY);
  await open(page, OWN_PATH);
};

test('AC13 the game form passes the audit at 360 px, with errors shown', async ({ page }) => {
  await open(page, '/');
  await page.getByRole('button', { name: 'Nuevo juego' }).click();
  await dialog(page).getByRole('button', { name: 'Guardar' }).click();
  await expect(dialog(page).getByText('Este campo es obligatorio.')).toBeVisible();
  await audit(page);
});

test('AC13 the expansion form passes the audit at 360 px', async ({ page }) => {
  await openOwn(page);
  await page.getByRole('button', { name: 'Editar expansión' }).click();
  await dialog(page).getByRole('textbox', { name: 'Nombre' }).fill('');
  await dialog(page).getByRole('button', { name: 'Guardar' }).click();
  await expect(dialog(page).getByText('Este campo es obligatorio.')).toBeVisible();
  await audit(page);
});

test('AC13 the confirmation passes the audit at 360 px', async ({ page }) => {
  await open(page, '/');
  await page.getByRole('button', { name: 'Nuevo juego' }).click();
  await dialog(page).getByRole('textbox', { name: 'Nombre' }).fill('Lorcana');
  await dialog(page).getByRole('button', { name: 'Guardar' }).click();
  await page.getByRole('button', { name: 'Borrar juego' }).click();
  await expect(dialog(page)).toContainText('«Lorcana»');
  await audit(page);
});

test('AC13 a game is created with the keyboard only', async ({ page }) => {
  await open(page, '/');
  const opener = page.getByRole('button', { name: 'Nuevo juego' });
  await opener.focus();
  await page.keyboard.press('Enter');
  await expect(dialog(page).getByRole('textbox', { name: 'Nombre' })).toBeFocused();
  await page.keyboard.type('Lorcana');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: /Lorcana/, pressed: true })).toBeVisible();
  await page.getByRole('button', { name: 'Editar juego' }).focus();
  await page.keyboard.press('Enter');
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Editar juego' })).toBeFocused();
});

test('AC12 the forms and their errors follow the chosen language', async ({ page }) => {
  await open(page, '/');
  await page.getByRole('button', { name: 'Nuevo juego' }).click();
  await dialog(page).getByRole('textbox', { name: 'Nombre' }).fill('Lorcana');
  await dialog(page).getByRole('button', { name: 'Guardar' }).click();
  await page.goto('/');
  await page.getByRole('button', { name: 'Nuevo juego' }).click();
  await dialog(page).getByRole('button', { name: 'Guardar' }).click();
  await expect(dialog(page).getByText('Este campo es obligatorio.')).toBeVisible();
  await page.keyboard.press('Escape');
  await chooseLanguage(page, 'en');
  await page.getByRole('button', { name: 'New game' }).click();
  await dialog(page).getByRole('textbox', { name: 'Name' }).fill('lorcana');
  await dialog(page).getByRole('button', { name: 'Save' }).click();
  await expect(dialog(page).getByText('There is already a game with that name.')).toBeVisible();
  await expect(dialog(page).getByRole('textbox', { name: 'Name' })).toHaveValue('lorcana');
});

test('AC13 an expansion is edited with the keyboard only', async ({ page }) => {
  await openOwn(page);
  const opener = page.getByRole('button', { name: 'Editar expansión' });
  await opener.focus();
  await page.keyboard.press('Enter');
  const name = dialog(page).getByRole('textbox', { name: 'Nombre' });
  await expect(dialog(page).locator(':focus')).toHaveCount(1);
  await name.focus();
  await page.keyboard.press('ControlOrMeta+A');
  await page.keyboard.type('Treinta');
  await page.keyboard.press('Enter');
  await expect(dialog(page)).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Treinta');
  await expect(opener).toBeFocused();
});
