import { Locator, Page, expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { dialog, heading } from './support/own-list';
import { chooseLanguage, openTools } from './support/nav';

const read = (language: string) =>
  JSON.parse(readFileSync(`src/app/core/i18n/${language}.json`, 'utf8'));
const ES = read('es');
const EN = read('en');
const PATH = '/calculadora/';

interface Texts {
  title: string;
  intro: string;
  use: string;
  sections: { heading: string; paragraphs: string[] }[];
}

const shown = ({ title, intro, use, sections }: Texts) => [
  title,
  intro,
  use,
  ...sections.flatMap(({ heading, paragraphs }) => [heading, ...paragraphs]),
];

const open = async (page: Page, path: string) => {
  await page.goto(path);
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  await page.waitForLoadState('networkidle');
};
const textbox = (container: Locator, name: string) =>
  container.getByRole('textbox', { name, exact: true });
const result = (container: Locator) => container.getByRole('status').filter({ hasText: '€/sobre' });
const calculate = async (container: Locator) => {
  await container
    .getByRole('combobox', { name: 'Expansión', exact: true })
    .selectOption('30-aniversario');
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

test('AC17 publishes the calculator with its title, date and tool', async ({ page, request }) => {
  const html = await (await request.get(PATH)).text();
  expect(html).toContain('Conversor a euros');
  await open(page, PATH);
  await expect(heading(page)).toHaveText(ES.tools.page.title);
  await expect(page).toHaveTitle(ES.tools.page.meta.title);
  const main = page.getByRole('main');
  await expect(main.locator('time')).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}$/);
  await expect(main.getByRole('heading', { level: 2, name: ES.tools.page.use })).toBeVisible();
  await expect(textbox(main, 'CNY')).toHaveCount(0);
  await main.getByRole('link', { name: ES.common.footer.methodology }).click();
  await expect(heading(page)).toHaveText(ES.pages.methodology.title);
});

test('AC18 shows the calculator wholly in English, with the same sections', async ({ page }) => {
  await open(page, PATH);
  const main = page.getByRole('main');
  const sections = main.getByRole('heading', { level: 2 });
  await expect(heading(page)).toHaveText(ES.tools.page.title);
  const count = await sections.count();
  await chooseLanguage(page, 'en');
  await expect(heading(page)).toHaveText(EN.tools.page.title);
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(sections).toHaveCount(count);
  for (const text of [...shown(EN.tools.page), EN.tools.converter.heading]) {
    await expect(main).toContainText(text);
  }
  for (const text of [...shown(ES.tools.page), ES.tools.converter.heading, ES.common.updated]) {
    await expect(main).not.toContainText(text);
  }
});

test('AC20 calculates the same on the page and in the panel', async ({ page, browser }) => {
  await open(page, PATH);
  const onPage = await calculate(page.getByRole('main'));
  await openTools(page);
  await expect(textbox(dialog(page), 'Sobres')).toHaveValue('9');
  await expect(textbox(dialog(page), 'Precio €')).toHaveValue('67,50');
  await expect(result(dialog(page))).toHaveText(onPage);

  const context = await browser.newContext();
  const other = await context.newPage();
  await open(other, '/');
  await openTools(other);
  expect(await calculate(dialog(other))).toBe(onPage);
  await context.close();
});

test('AC20 keeps what was written before the page is interactive', async ({ page }) => {
  const held: (() => Promise<void>)[] = [];
  let isReleased = false;
  await page.route('**/*.js', async (route) => {
    if (isReleased) await route.continue();
    else held.push(() => route.continue());
  });
  await page.goto(PATH, { waitUntil: 'commit' });
  const main = page.getByRole('main');
  const expansion = main.getByRole('combobox', { name: 'Expansión', exact: true });
  const currency = main.getByRole('combobox', { name: 'Moneda', exact: true });
  await expansion.selectOption('30-aniversario');
  await textbox(main, 'Sobres').fill('9');
  await textbox(main, 'Precio €').fill('67,50');
  await textbox(main, 'Importe').fill('68');
  await currency.selectOption('JPY');
  await expect(page.locator('app-root')).toHaveAttribute('ngh');
  isReleased = true;
  await Promise.all(held.map((resume) => resume()));
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  await page.waitForLoadState('networkidle');
  await expect(expansion).toHaveValue('30-aniversario');
  await expect(textbox(main, 'Sobres')).toHaveValue('9');
  await expect(textbox(main, 'Precio €')).toHaveValue('67,50');
  await expect(textbox(main, 'Importe')).toHaveValue('68');
  await expect(currency).toHaveValue('JPY');
  await expect(result(main)).toContainText('7,50 €/sobre');
  await openTools(page);
  await expect(textbox(dialog(page), 'Precio €')).toHaveValue('67,50');
});

test('AC22 creates no cookie on the calculator', async ({ page, context }) => {
  await open(page, PATH);
  await calculate(page.getByRole('main'));
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await context.cookies()).toEqual([]);
});

test('5a-10 folds the rates, reads five values and shows no field', async ({ page }) => {
  await open(page, PATH);
  const main = page.getByRole('main');
  const rates = main.locator('details');
  await expect(rates).not.toHaveAttribute('open');
  await rates.locator('summary').click();
  for (const text of ['CNY 7,524', 'JPY 177,58', 'KRW 1.499,01', 'TWD 36,8', 'HKD 8,8316'])
    await expect(rates).toContainText(text);
  await expect(main.getByRole('textbox', { name: 'CNY', exact: true })).toHaveCount(0);
});

for (const [language, texts] of [
  ['es', ES],
  ['en', EN],
] as const) {
  test(`5a-11 puts the tool between its heading and the text sections in ${language}`, async ({
    page,
  }) => {
    await open(page, PATH);
    if (language === 'en') {
      await chooseLanguage(page, 'en');
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    }
    const main = page.getByRole('main');
    const top = async (locator: Locator) => (await locator.boundingBox())?.y ?? Number.NaN;
    const use = main.getByRole('heading', { level: 2, name: texts.tools.page.use, exact: true });
    const first = main.getByRole('heading', {
      level: 2,
      name: texts.tools.page.sections[0].heading,
      exact: true,
    });
    const tool = main.getByRole('textbox').first();
    const [useTop, toolTop, firstTop] = [await top(use), await top(tool), await top(first)];
    expect(useTop).toBeLessThan(toolTop);
    expect(toolTop).toBeLessThan(firstTop);
  });
}
