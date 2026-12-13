import { Page, expect } from '@playwright/test';
import {
  CALENDAR_KEY,
  CATALOG_PAGE,
  ETB,
  EXPANSIONS,
  FINDING,
  LIBRARY_KEY,
  MARKUP,
  NEWS_KEY,
  OWN_PAGE,
  PHOTO,
  RATES_KEY,
  SEED,
  backupOf,
  chooseFile,
  downloadWith,
  everything,
  expansionKey,
  open,
  openSeeded,
  test,
} from './support/backup';
import { button, dialog, heading, stored } from './support/own-list';

const RESET_ALL = 'Restablecer todas las expansiones';
const TODAY = /\d{4}-\d{2}-\d{2}\.json$/;

const isInjected = (page: Page) => page.evaluate(() => 'isInjected' in window);
const item = (page: Page, name: string) =>
  page.getByRole('listitem').filter({ has: page.getByRole('heading', { name, exact: true }) });
const nav = (page: Page, name: string) =>
  page.getByRole('banner').getByRole('link', { name, exact: true });

test('AC11 AC13 reaches the private data page and offers no old data', async ({ page }) => {
  await open(page, '/');
  await nav(page, 'Datos').click();
  await expect(page).toHaveURL(/\/data$/);
  await expect(heading(page)).toHaveText('Datos');
  await expect(page).toHaveTitle('Datos | BoosterMath');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(button(page, 'Exportar todo')).toBeVisible();
  await expect(button(page, 'Descargar datos antiguos')).toHaveCount(0);
  await page.reload();
  await expect(heading(page)).toHaveText('Datos');
});

test('AC11 downloads the old data as it is stored', async ({ page }) => {
  const old = JSON.stringify({ mine: [], hidden: [] });
  await page.addInitScript((text) => localStorage.setItem('boostermath.v1.cal', text), old);
  await open(page);
  const file = await downloadWith(page, () => button(page, 'Descargar datos antiguos').click());
  expect(file.name).toMatch(/^boostermath-antiguos-/);
  expect(JSON.parse(file.text)).toEqual({
    format: 'boostermath-v1-storage',
    version: 1,
    keys: { 'boostermath.v1.cal': old },
  });
});

test('AC2 AC3 AC6 exports everything, clears the browser and imports it back', async ({ page }) => {
  await openSeeded(page);
  const file = await downloadWith(page, () => button(page, 'Exportar todo').click());
  expect(file.name).toMatch(/^boostermath-todo-/);
  expect(file.name).toMatch(TODAY);
  await expect(page.getByRole('main').getByRole('status')).toContainText('Archivo descargado.');

  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(heading(page)).toHaveText('Datos');
  const empty = await everything(page);
  await chooseFile(page, file.text);
  await expect(dialog(page)).toContainText('Hallazgos que se añaden: 1.');
  await expect(dialog(page)).toContainText('Trae datos del calendario.');
  await expect(dialog(page)).toContainText(MARKUP);
  expect(await everything(page)).toEqual(empty);
  await button(page, 'Cancelar').click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(button(page, 'Importar archivo')).toBeFocused();
  expect(await everything(page)).toEqual(empty);

  await chooseFile(page, file.text);
  await button(page, 'Importar').click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(page.getByRole('main').getByRole('status')).toContainText('Datos importados.');
  const { games, expansions, expansionEdits } = SEED[LIBRARY_KEY];
  expect(await stored(page, LIBRARY_KEY)).toMatchObject({ games, expansions, expansionEdits });
  for (const [id, { findings, products }] of Object.entries(EXPANSIONS)) {
    expect(await stored(page, expansionKey(id))).toMatchObject({ findings, products });
  }
  for (const key of [CALENDAR_KEY, NEWS_KEY, RATES_KEY]) {
    expect(await stored(page, key)).toEqual(SEED[key]);
  }

  await nav(page, 'Noticias').click();
  await expect(page.getByRole('main')).toContainText('Mi tienda');
  await open(page, CATALOG_PAGE);
  await expect(heading(page)).toHaveText('Mi aniversario');
  await expect(item(page, ETB).locator('app-picture img')).toHaveAttribute('src', PHOTO);
  await item(page, ETB).getByText('Detalles').click();
  await expect(item(page, ETB)).toContainText(`Tus observaciones: ${MARKUP}`);
  await open(page, OWN_PAGE);
  await expect(heading(page)).toHaveText(MARKUP);
  await expect(item(page, MARKUP)).toBeVisible();
  await expect(page.locator('img[src="x"]')).toHaveCount(0);
  expect(await isInjected(page)).toBe(false);
});

test('AC5 AC6 says why a file is rejected and changes nothing', async ({ page }) => {
  await openSeeded(page);
  const before = await everything(page);
  const attempts = [
    ['nada', 'El archivo no es un JSON.'],
    ['{"a":1}', 'El archivo no es una copia de BoosterMath.'],
    ['{"format":"boostermath-backup","version":2}', 'versión más nueva'],
    [backupOf({ ...FINDING, url: 'javascript:alert(1)' }), 'El archivo no es válido.'],
  ];
  for (const [content, reason] of attempts) {
    await chooseFile(page, content);
    await expect(page.getByRole('main').getByRole('status')).toContainText(reason);
    await expect(dialog(page)).toHaveCount(0);
    expect(await everything(page)).toEqual(before);
  }
  await chooseFile(page, backupOf(FINDING));
  await expect(dialog(page)).toContainText('Hallazgos que se añaden: 0.');
});

test('AC10 resets all the catalogue expansions only after confirming', async ({ page }) => {
  await openSeeded(page);
  const before = await everything(page);
  await button(page, RESET_ALL).click();
  await expect(dialog(page)).toContainText('Esta acción no se puede deshacer.');
  const file = await downloadWith(page, () => button(page, 'Exportar antes').click());
  expect(file.name).toMatch(/^boostermath-todo-/);
  await button(page, 'Cancelar').click();
  await expect(button(page, RESET_ALL)).toBeFocused();
  expect(await everything(page)).toEqual(before);

  await button(page, RESET_ALL).click();
  await button(page, 'Restablecer').click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(page.getByRole('main').getByRole('status')).toContainText(
    'Expansiones restablecidas.',
  );
  expect(await stored(page, expansionKey('30-aniversario'))).toMatchObject({
    findings: [],
    products: {},
  });
  expect((await stored(page, LIBRARY_KEY)).expansionEdits).toEqual({});
  expect((await stored(page, LIBRARY_KEY)).expansions).toEqual(SEED[LIBRARY_KEY].expansions);
  for (const key of [expansionKey('propia'), CALENDAR_KEY, NEWS_KEY, RATES_KEY]) {
    expect(await stored(page, key)).toEqual(SEED[key]);
  }
});

test('AC1 exports one expansion without the data of the others', async ({ page }) => {
  await openSeeded(page, CATALOG_PAGE);
  const before = await everything(page);
  const file = await downloadWith(page, () => button(page, 'Exportar expansión').click());
  expect(file.name).toMatch(/^boostermath-30-aniversario-/);
  expect(file.name).toMatch(TODAY);
  const content = JSON.parse(file.text);
  expect(Object.keys(content.data)).toEqual(['30-aniversario']);
  expect(content).not.toHaveProperty('calendar');
  expect(content.expansions).toEqual([]);
  expect(await everything(page)).toEqual(before);
});

test('AC9 resets one expansion only after confirming', async ({ page }) => {
  await openSeeded(page, CATALOG_PAGE);
  const opener = button(page, 'Restablecer expansión');
  await expect(heading(page)).toHaveText('Mi aniversario');
  const before = await everything(page);
  await opener.click();
  await expect(dialog(page)).toContainText('«Mi aniversario»');
  await button(page, 'Cancelar').click();
  await expect(opener).toBeFocused();
  expect(await everything(page)).toEqual(before);

  await opener.click();
  await button(page, 'Restablecer').click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(page.getByRole('main')).toContainText('Expansión restablecida.');
  await expect(heading(page)).not.toHaveText('Mi aniversario');
  await expect(item(page, ETB).locator('app-picture img')).not.toHaveAttribute('src', PHOTO);
  expect((await stored(page, expansionKey('30-aniversario'))).products).toEqual({});
  expect((await stored(page, expansionKey('30-aniversario'))).findings).not.toContainEqual(FINDING);
  for (const key of [expansionKey('propia'), CALENDAR_KEY, NEWS_KEY, RATES_KEY]) {
    expect(await stored(page, key)).toEqual(SEED[key]);
  }
});

test('AC9 offers no reset in an own expansion', async ({ page }) => {
  await openSeeded(page, OWN_PAGE);
  await expect(button(page, 'Exportar expansión')).toBeVisible();
  await expect(button(page, 'Restablecer expansión')).toHaveCount(0);
});
