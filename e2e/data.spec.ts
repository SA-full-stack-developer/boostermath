import { Page, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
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
import { navLink } from './support/nav';
import { flipCard } from './support/card';
import { NARROW_WIDTHS, expectFits, useWideFont } from './support/fit';
import { LANGUAGE_KEY } from './support/visual';

const RESET_ALL = 'Restablecer todas las expansiones';
const TODAY = /\d{4}-\d{2}-\d{2}\.json$/;

const isInjected = (page: Page) => page.evaluate(() => 'isInjected' in window);
const item = (page: Page, name: string) =>
  page.getByRole('listitem').filter({ has: page.getByRole('heading', { name, exact: true }) });

test('AC11 AC13 reaches the private data page and offers no old data', async ({ page }) => {
  await open(page, '/');
  await (await navLink(page, 'Datos')).click();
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

  await (await navLink(page, 'Noticias')).click();
  await expect(page.getByRole('main')).toContainText('Mi tienda');
  await open(page, CATALOG_PAGE);
  await expect(heading(page)).toHaveText('Mi aniversario');
  await expect(item(page, ETB).locator('app-picture img')).toHaveAttribute('src', PHOTO);
  await flipCard(page, ETB);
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

const ZONES = {
  es: {
    backup: 'Copia de seguridad',
    danger: 'Zona delicada',
    export: 'Exportar todo',
    pick: 'Importar archivo',
    reset: RESET_ALL,
    old: 'Descargar datos antiguos',
    phrase: 'Esta acción no se puede deshacer.',
  },
  en: {
    backup: 'Backup',
    danger: 'Danger zone',
    export: 'Export all',
    pick: 'Import file',
    reset: 'Reset all expansions',
    old: 'Download old data',
    phrase: 'This cannot be undone.',
  },
};
const unchanged = (language: 'es' | 'en') => {
  const { message } = JSON.parse(readFileSync(`src/app/core/i18n/${language}.json`, 'utf8')).data
    .reset;
  return message.split('. ')[1] + '.';
};
const OLD_KEY = 'boostermath.v1.cal';
const region = (page: Page, name: string) => page.getByRole('region', { name, exact: true });
const background = (locator: ReturnType<Page['locator']>) =>
  locator.evaluate((element) => getComputedStyle(element).backgroundColor);
const colorsOf = (locator: ReturnType<Page['locator']>) =>
  locator.evaluate((element) => {
    const { color, borderTopColor } = getComputedStyle(element);
    return { color, border: borderTopColor };
  });
const useLanguage = (page: Page, language: 'es' | 'en') =>
  page.addInitScript(
    ([key, value]) => localStorage.setItem(key, JSON.stringify({ v: 1, data: value })),
    [LANGUAGE_KEY, language],
  );
const openWithOldData = async (page: Page) => {
  await page.addInitScript((key) => localStorage.setItem(key, '{}'), OLD_KEY);
  await openSeeded(page);
};
const openWithoutCatalog = async (page: Page) => {
  await page.route('**/data/gem-pack.json', (route) => route.abort());
  await open(page);
};

for (const language of ['es', 'en'] as const) {
  const text = ZONES[language];

  test(`5c-1 5c-11 puts each button in its own titled zone, ${language}`, async ({ page }) => {
    await useLanguage(page, language);
    await openWithOldData(page);
    const backup = region(page, text.backup);
    const danger = region(page, text.danger);
    await expect(backup.getByRole('heading', { level: 2, name: text.backup })).toBeVisible();
    await expect(danger.getByRole('heading', { level: 2, name: text.danger })).toBeVisible();
    for (const name of [text.export, text.pick, text.old]) {
      await expect(backup.getByRole('button', { name, exact: true })).toBeVisible();
      await expect(danger.getByRole('button', { name, exact: true })).toHaveCount(0);
    }
    await expect(danger.getByRole('button', { name: text.reset, exact: true })).toBeVisible();
    await expect(backup.getByRole('button', { name: text.reset, exact: true })).toHaveCount(0);
    await expect(danger).toContainText(text.phrase);
    await expect(danger).toContainText(unchanged(language));
    await expect(backup).not.toContainText(text.phrase);
  });

  for (const width of NARROW_WIDTHS) {
    test(`5c-1 fits the zones with a wide font at ${width} px, ${language}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 740 });
      await useLanguage(page, language);
      await openWithOldData(page);
      await useWideFont(page);
      await expectFits(page, width, [
        region(page, text.backup),
        region(page, text.danger),
        page.getByRole('button'),
      ]);
    });
  }
}

test('5c-2 the reset button is an outline, not a filled button', async ({ page }) => {
  await openSeeded(page);
  const danger = region(page, ZONES.es.danger);
  const reset = danger.getByRole('button', { name: RESET_ALL, exact: true });
  const filled = await background(button(page, 'Exportar todo'));
  expect(filled).not.toBe('rgba(0, 0, 0, 0)');
  expect(await background(button(page, 'Importar archivo'))).not.toBe('rgba(0, 0, 0, 0)');
  expect(await background(reset)).toBe('rgba(0, 0, 0, 0)');
  expect(await background(reset)).not.toBe(filled);
  const zone = await background(danger);
  const rest = await colorsOf(reset);
  expect(rest.color).not.toBe(zone);
  expect(rest.border).not.toBe(zone);
  await reset.hover();
  expect(await background(reset)).toBe('rgba(0, 0, 0, 0)');
  expect(await colorsOf(reset)).toEqual(rest);
  await reset.click();
  await expect(dialog(page)).toBeVisible();
});

test('5c-2 3 the reset button keeps its outline when it is disabled', async ({ page }) => {
  await openWithoutCatalog(page);
  const reset = region(page, ZONES.es.danger).getByRole('button', { name: RESET_ALL });
  await expect(reset).toBeDisabled();
  expect(await background(reset)).toBe('rgba(0, 0, 0, 0)');
  const zone = await background(region(page, ZONES.es.danger));
  const { color, border } = await colorsOf(reset);
  expect(color).not.toBe(zone);
  expect(border).not.toBe(zone);
});

test('5c-3 5c-1 without the full catalog, import and reset are disabled and announced', async ({
  page,
}) => {
  await openWithoutCatalog(page);
  const notice = page.getByText('El catálogo no se ha cargado entero', { exact: false });
  await expect(notice).toBeVisible();
  await expect(page.locator('[aria-live="polite"]').filter({ has: notice })).toHaveCount(1);
  await expect(region(page, ZONES.es.backup)).not.toContainText('El catálogo no se ha cargado');
  await expect(region(page, ZONES.es.danger)).not.toContainText('El catálogo no se ha cargado');
  await expect(button(page, 'Importar archivo')).toBeDisabled();
  await expect(button(page, RESET_ALL)).toBeDisabled();
  await expect(button(page, 'Exportar todo')).toBeEnabled();
});

test('5c-4 keeps the old data notice and download inside the backup zone', async ({ page }) => {
  await openWithOldData(page);
  const backup = region(page, ZONES.es.backup);
  await expect(backup).toContainText('Este navegador aún guarda datos de la app antigua');
  await expect(backup.getByRole('button', { name: ZONES.es.old, exact: true })).toBeVisible();
  await expect(region(page, ZONES.es.danger)).not.toContainText('app antigua');
});

test('5c-4 offers no old data download when there is none', async ({ page }) => {
  await openSeeded(page);
  await expect(page.getByText('app antigua')).toHaveCount(0);
});
