import { Page, expect, test as base } from '@playwright/test';
import {
  NARROW_WIDTHS,
  boxOf,
  expectFits,
  expectNoTruncation,
  expectTapTarget,
  useWideFont,
} from './support/fit';
import { breakStorage, button, dialog, stored } from './support/own-list';
import { chooseLanguage, navLink, openRates, openTools } from './support/nav';

const PIXEL = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
const POKEMON_30 = '/juegos/pokemon/30-aniversario';
const GEM_PACK = '/juegos/pokemon/gem-pack';
const KEY = 'boostermath.v2.rates';

const test = base.extend<{ errors: string[] }>({
  errors: [
    async ({ context }, use) => {
      const errors: string[] = [];
      context.on('weberror', (error) => errors.push(error.error().message));
      await context.route(
        (url) => url.hostname !== 'localhost',
        (route) => route.fulfill({ contentType: 'image/gif', body: PIXEL }),
      );
      await use(errors);
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

const open = async (page: Page, path: string) => {
  await page.goto(path);
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  await page.waitForLoadState('networkidle');
};
const holdCatalog = async (page: Page) => {
  const held: (() => Promise<void>)[] = [];
  let isReleased = false;
  await page.route('**/data/*.json', async (route) => {
    if (isReleased) await route.continue();
    else held.push(() => route.continue());
  });
  return async () => {
    isReleased = true;
    await Promise.all(held.map((resume) => resume()));
  };
};
const showTools = async (page: Page) => {
  await openTools(page);
  await expect(dialog(page)).toBeVisible();
};
const closeTools = async (page: Page) => {
  await button(page, 'Cerrar').click();
  await expect(dialog(page)).toHaveCount(0);
};
const field = (page: Page, name: string) =>
  dialog(page).getByRole('textbox', { name, exact: true });
const select = (page: Page, name: string) =>
  dialog(page).getByRole('combobox', { name, exact: true });
const enter = async (page: Page, name: string, text: string) => {
  await field(page, name).fill(text);
  await field(page, name).press('Enter');
};
const convert = async (page: Page, amount: string, currency: string) => {
  await field(page, 'Importe').fill(amount);
  await select(page, 'Moneda').selectOption(currency);
};
const product = (page: Page, name: string) =>
  page
    .getByRole('listitem')
    .filter({ has: page.getByRole('heading', { level: 2, name, exact: true }) });
const announced = (page: Page, text: string) =>
  dialog(page).getByRole('status').filter({ hasText: text });

test('AC1 opens one tool over the home and over an expansion, without moving', async ({ page }) => {
  for (const path of ['/', POKEMON_30]) {
    await open(page, path);
    await expect(dialog(page)).toHaveCount(0);
    await showTools(page);
    await expect(dialog(page)).toHaveCount(1);
    await expect(page).toHaveURL(path);
    await closeTools(page);
  }
});

test('AC2 keeps what was written and the chosen expansion between pages', async ({ page }) => {
  await open(page, POKEMON_30);
  await showTools(page);
  await expect(select(page, 'Expansión')).toHaveValue('30-aniversario');
  await select(page, 'Expansión').selectOption('gem-pack');
  await field(page, 'Sobres').fill('9');
  await field(page, 'Importe').fill('68');
  await closeTools(page);
  await (await navLink(page, 'Noticias')).click();
  await showTools(page);
  await expect(dialog(page)).toHaveCount(1);
  await expect(select(page, 'Expansión')).toHaveValue('gem-pack');
  await expect(field(page, 'Sobres')).toHaveValue('9');
  await expect(field(page, 'Importe')).toHaveValue('68');
  await closeTools(page);
  await page.goBack();
  await expect(page).toHaveURL(POKEMON_30);
  await showTools(page);
  await expect(select(page, 'Expansión')).toHaveValue('30-aniversario');
  await expect(field(page, 'Sobres')).toHaveValue('9');
});

test('AC3 AC4 AC6 AC7 calculates and converts to euros', async ({ page }) => {
  await open(page, POKEMON_30);
  await showTools(page);
  await field(page, 'Sobres').fill('9');
  await field(page, 'Precio €').fill('54,00');
  await expect(announced(page, '6,00 €/sobre')).toContainText('Compra');
  await field(page, 'Precio €').fill('67,50');
  await expect(dialog(page)).toContainText('7,50 €/sobre');
  await expect(dialog(page)).toContainText('Aceptable');
  await field(page, 'Sobres').fill('1,5');
  await expect(dialog(page)).toContainText('Escribe un número entero de sobres');
  await expect(dialog(page)).not.toContainText('€/sobre');
  await expect(select(page, 'Moneda').getByRole('option')).toHaveText([
    'CNY',
    'JPY',
    'KRW',
    'TWD',
    'HKD',
  ]);
  await convert(page, '68', 'CNY');
  await expect(announced(page, '9,04 €')).toBeVisible();
});

test('AC8 AC9 AC10 a new rate reaches two expansions and survives a reload', async ({ page }) => {
  await open(page, POKEMON_30);
  await expect(product(page, 'Caja 20 sobres CN')).toContainText('PVP 47,85 €');
  await showTools(page);
  await openRates(page);
  await convert(page, '360', 'CNY');
  await field(page, 'CNY').clear();
  await field(page, 'CNY').pressSequentially('10,00');
  expect(await page.evaluate((key) => localStorage.getItem(key), KEY)).toBeNull();
  await field(page, 'CNY').press('Enter');
  await expect(dialog(page)).toBeVisible();
  await expect(field(page, 'CNY')).toHaveValue('10,00');
  await expect(dialog(page)).toContainText('36,00 €');
  await closeTools(page);
  await expect(product(page, 'Caja 20 sobres CN')).toContainText('PVP 36,00 €');
  await open(page, GEM_PACK);
  await expect(product(page, 'Gem Pack Badge Set (chino)')).toContainText('PVP 3,90 €');
  await showTools(page);
  await openRates(page);
  await expect(field(page, 'CNY')).toHaveValue('10');
  expect(await stored(page, KEY)).toEqual({ edits: { CNY: 10 } });
});

test('AC11 does not save a rate that is not valid', async ({ page }) => {
  await open(page, '/news');
  await showTools(page);
  await openRates(page);
  await field(page, 'CNY').fill('x');
  await field(page, 'CNY').blur();
  await expect(field(page, 'CNY')).toHaveAttribute('aria-invalid', 'true');
  await expect(dialog(page)).toContainText('Escribe un tipo mayor que 0');
  await convert(page, '68', 'CNY');
  await expect(dialog(page)).toContainText('9,04 €');
  expect(await page.evaluate((key) => localStorage.getItem(key), KEY)).toBeNull();
});

test('keeps the previous rate when a field is erased and left', async ({ page }) => {
  await open(page, '/news');
  await showTools(page);
  await openRates(page);
  await field(page, 'KRW').press('End');
  for (let left = '1.499,01'.length; left; left--) await field(page, 'KRW').press('Backspace');
  await field(page, 'KRW').blur();
  await expect(field(page, 'KRW')).toHaveValue('');
  await expect(dialog(page)).toContainText('Este campo es obligatorio');
  await convert(page, '1499,01', 'KRW');
  await expect(announced(page, '1,00 €')).toBeVisible();
  expect(await page.evaluate((key) => localStorage.getItem(key), KEY)).toBeNull();
});

test('shows each rate with its own value and the note about their source', async ({ page }) => {
  await open(page, '/news');
  await showTools(page);
  await openRates(page);
  for (const [currency, rate] of [
    ['CNY', '7,524'],
    ['JPY', '177,58'],
    ['KRW', '1.499,01'],
    ['TWD', '36,8'],
    ['HKD', '8,8316'],
  ])
    await expect(field(page, currency)).toHaveValue(rate);
  await expect(dialog(page)).toContainText('referencia BCE del 16/10/2026');
  await expect(dialog(page)).not.toContainText('Editables');
  await closeTools(page);
  await chooseLanguage(page, 'en');
  await showTools(page);
  await openRates(page);
  await expect(page.getByRole('dialog')).toContainText('ECB reference rate of 16/10/2026');
});

test('keeps the rates read-only, with no warning, while the catalog loads', async ({ page }) => {
  const releaseCatalog = await holdCatalog(page);
  await page.goto('/news');
  await showTools(page);
  await openRates(page);
  await expect(field(page, 'CNY')).toHaveAttribute('readonly');
  await expect(dialog(page)).not.toContainText('los tipos son de solo lectura');
  await releaseCatalog();
  await expect(field(page, 'CNY')).toHaveValue('7,524');
  await expect(field(page, 'CNY')).not.toHaveAttribute('readonly');
});

test('AC13 clears the save warning on the rate that already applies', async ({ page }) => {
  await open(page, '/news');
  await showTools(page);
  await openRates(page);
  await breakStorage(page);
  await enter(page, 'CNY', '8');
  await expect(dialog(page)).toContainText('No se ha podido guardar');
  await enter(page, 'CNY', '7,524');
  await expect(dialog(page)).not.toContainText('No se ha podido guardar');
});

test('tells that the catalog failed and leaves the rates read-only', async ({ page }) => {
  await page.route('**/data/*.json', (route) => route.abort());
  await page.goto('/news');
  await showTools(page);
  await openRates(page);
  await expect(dialog(page)).toContainText('los tipos son de solo lectura');
  await expect(field(page, 'CNY')).toHaveAttribute('readonly');
  await field(page, 'Sobres').fill('9');
  await field(page, 'Precio €').fill('67,50');
  await expect(dialog(page)).toContainText('Aceptable');
});

test('AC14 changes the texts of the open tool with the language', async ({ page, context }) => {
  await open(page, POKEMON_30);
  await showTools(page);
  await field(page, 'Sobres').fill('9');
  await field(page, 'Precio €').fill('54');
  const other = await context.newPage();
  await open(other, '/news');
  await chooseLanguage(other, 'en');
  await expect(dialog(page).getByRole('heading', { name: 'Price per pack' })).toBeVisible();
  await expect(dialog(page)).toContainText('6,00 €/pack');
  await expect(dialog(page)).toContainText('Buy');
  await expect(field(page, 'Packs')).toHaveValue('9');
});

test('AC16 the served HTML has no tool', async ({ request }) => {
  for (const path of ['/', POKEMON_30, '/news']) {
    const html = await (await request.get(path)).text();
    expect(html).toContain('<app-root');
    expect(html).not.toContain('app-tools-panel');
    expect(html).not.toContain('Conversor a euros');
  }
});

test('5a-8 shows three cards, one heading each', async ({ page }) => {
  await open(page, '/news');
  await showTools(page);
  for (const name of ['Precio por sobre', 'Conversor a euros', 'Tipos de cambio'])
    await expect(dialog(page).getByText(name, { exact: false }).first()).toBeVisible();
  await expect(dialog(page).getByRole('heading', { level: 3 })).toHaveCount(3);
});

test('5a-10 opens with the rates folded and Enter and click toggle them', async ({ page }) => {
  await open(page, '/news');
  await showTools(page);
  const rates = dialog(page).locator('details');
  const summary = rates.locator('summary');
  await expect(rates).not.toHaveAttribute('open');
  await expect(field(page, 'CNY')).toBeHidden();
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(rates).toHaveAttribute('open');
  await expect(field(page, 'CNY')).toBeVisible();
  await summary.click();
  await expect(rates).not.toHaveAttribute('open');
  await summary.click();
  await expect(rates).toHaveAttribute('open');
});

test('5a-9 stamps the verdict with the result in view, without scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await open(page, POKEMON_30);
  await showTools(page);
  await field(page, 'Sobres').fill('9');
  for (const [price, rate, verdict] of [
    ['54', '6,00 €/sobre', 'Compra'],
    ['67,50', '7,50 €/sobre', 'Aceptable'],
    ['90', '10,00 €/sobre', 'Caro'],
  ]) {
    await field(page, 'Precio €').fill(price);
    const result = announced(page, rate);
    await expect(result).toContainText(verdict);
    await expect(result).toBeInViewport({ ratio: 1 });
    expect(await dialog(page).evaluate((element) => element.scrollTop)).toBe(0);
  }
});

test('5a-8 keeps the converter result to one line and does not move when it appears', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await open(page, POKEMON_30);
  await showTools(page);
  const card = dialog(page).locator('.tools-calculator__card').nth(1);
  const result = card.locator('.tools-calculator__result');
  const empty = { card: await boxOf(card), result: await boxOf(result) };
  expect(empty.result.height).toBeLessThanOrEqual(40);
  await convert(page, '100', 'CNY');
  await expect(result).toContainText('€');
  const filled = { card: await boxOf(card), result: await boxOf(result) };
  expect(filled.card.height).toBeCloseTo(empty.card.height, 0);
  expect(filled.result.height).toBeCloseTo(empty.result.height, 0);
});

for (const width of NARROW_WIDTHS) {
  test(`5a-8 fits the Aceptable stamp and the rates summary with a wide font at ${width} px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 740 });
    await open(page, POKEMON_30);
    await showTools(page);
    await useWideFont(page);
    await field(page, 'Sobres').fill('9');
    await field(page, 'Precio €').fill('67,50');
    const stamp = announced(page, '7,50 €/sobre');
    await expect(stamp).toContainText('Aceptable');
    const summary = dialog(page).locator('summary');
    await expectFits(page, width, [stamp, summary]);
    await expectNoTruncation(stamp);
    await expectNoTruncation(summary);
    await expectTapTarget(summary);
    await openRates(page);
    await expectFits(page, width, [dialog(page).locator('legend, label > span, button')]);
  });
}
