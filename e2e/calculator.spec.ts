import { Locator, Page, expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { heading } from './support/own-list';
import { chooseLanguage, navLink, openTools } from './support/nav';

const read = (language: string) =>
  JSON.parse(readFileSync(`src/app/core/i18n/${language}.json`, 'utf8'));
const ES = read('es');
const EN = read('en');
const PATH = '/tools';

const open = async (page: Page, path: string) => {
  await page.goto(path);
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  await page.waitForLoadState('networkidle');
};
const textbox = (container: Locator, name: string) =>
  container.getByRole('textbox', { name, exact: true });
const result = (container: Locator) => container.getByRole('status').filter({ hasText: '€/sobre' });
const calculate = async (container: Locator) => {
  await container.getByRole('button', { name: /^Expansión / }).click();
  await container.getByRole('option', { name: /30\.º Aniversario/ }).click();
  await textbox(container, 'Sobres').fill('9');
  await textbox(container, 'Precio €').fill('67,50');
  await expect(result(container)).toContainText('7,50 €/sobre');
  await expect(result(container)).toContainText('Aceptable');
  return ((await result(container).textContent()) ?? '').replace(/\s+/g, ' ').trim();
};

test.beforeEach(async ({ page }) => {
  await page.route(
    (url) => url.hostname !== 'localhost',
    (route) => route.abort(),
  );
});

test('AC17 shows the tool under its own title, outside the search engines', async ({ page }) => {
  await open(page, PATH);
  await expect(heading(page)).toHaveText(ES.common.tools);
  await expect(page).toHaveTitle(ES.tools.metaTitle);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  const main = page.getByRole('main');
  await expect(main.locator('time')).toHaveCount(0);
  await expect(main.getByRole('heading', { level: 2, name: ES.tools.page.use })).toBeVisible();
});

test('AC18 shows the tool wholly in English', async ({ page }) => {
  await open(page, PATH);
  const main = page.getByRole('main');
  const headings = main.getByRole('heading');
  const count = await headings.count();
  await chooseLanguage(page, 'en');
  await expect(heading(page)).toHaveText(EN.common.tools);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(headings).toHaveCount(count);
  for (const text of [EN.tools.page.use, EN.tools.converter.heading, EN.tools.ranges.heading]) {
    await expect(main).toContainText(text);
  }
  for (const text of [ES.tools.page.use, ES.tools.converter.heading, ES.tools.ranges.heading]) {
    await expect(main).not.toContainText(text);
  }
});

test('AC20 keeps the calculation when the page is left and opened again', async ({ page }) => {
  await open(page, PATH);
  const main = page.getByRole('main');
  const shown = await calculate(main);
  await (await navLink(page, 'Favoritos')).click();
  await openTools(page);
  await expect(textbox(main, 'Sobres')).toHaveValue('9');
  await expect(textbox(main, 'Precio €')).toHaveValue('67,50');
  await expect(result(main)).toHaveText(shown);
});

test('AC22 creates no cookie on the calculator', async ({ page, context }) => {
  await open(page, PATH);
  await calculate(page.getByRole('main'));
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await context.cookies()).toEqual([]);
});

test('5a-10 shows the five rates in fields that are not folded', async ({ page }) => {
  await open(page, PATH);
  const main = page.getByRole('main');
  await expect(main.locator('details')).toHaveCount(0);
  for (const [currency, rate] of [
    ['CNY', '7,524'],
    ['JPY', '177,58'],
    ['KRW', '1.499,01'],
    ['TWD', '36,8'],
    ['HKD', '8,8316'],
  ])
    await expect(textbox(main, currency)).toHaveValue(rate);
});

for (const [language, texts] of [
  ['es', ES],
  ['en', EN],
] as const) {
  test(`5a-11 puts the tool under its headings in ${language}`, async ({ page }) => {
    await open(page, PATH);
    if (language === 'en') {
      await chooseLanguage(page, 'en');
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    }
    const main = page.getByRole('main');
    const top = async (locator: Locator) => (await locator.boundingBox())?.y ?? Number.NaN;
    const use = main.getByRole('heading', { level: 2, name: texts.tools.page.use, exact: true });
    const tool = main.getByRole('textbox').first();
    const [titleTop, useTop, toolTop] = [await top(heading(page)), await top(use), await top(tool)];
    expect(titleTop).toBeLessThan(useTop);
    expect(useTop).toBeLessThan(toolTop);
  });
}
