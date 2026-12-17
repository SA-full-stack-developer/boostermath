import { Page, expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { heading } from './support/own-list';
import { chooseLanguage } from './support/nav';

const read = (language: string) =>
  JSON.parse(readFileSync(`src/app/core/i18n/${language}.json`, 'utf8'));
const ES = read('es');
const EN = read('en');
const FOOTER = [
  'calculator',
  'glossary',
  'faq',
  'methodology',
  'about',
  'legal',
  'privacy',
  'cookies',
  'terms',
];
const PAGES = [
  { key: 'glossary', path: '/glosario/', related: 'faq', relatedPath: '/faq' },
  { key: 'faq', path: '/faq/', related: 'glossary', relatedPath: '/glosario' },
  { key: 'methodology', path: '/metodologia/', related: 'about', relatedPath: '/sobre' },
  { key: 'about', path: '/sobre/', related: 'methodology', relatedPath: '/metodologia' },
  { key: 'legal', path: '/aviso-legal/', related: 'privacy', relatedPath: '/privacidad' },
  { key: 'privacy', path: '/privacidad/', related: 'cookies', relatedPath: '/cookies' },
  { key: 'cookies', path: '/cookies/', related: 'privacy', relatedPath: '/privacidad' },
  { key: 'terms', path: '/condiciones/', related: 'legal', relatedPath: '/aviso-legal' },
];

interface Texts {
  title: string;
  intro: string;
  sections: { heading: string; paragraphs: string[] }[];
}

const shown = ({ title, intro, sections }: Texts) => [
  title,
  intro,
  ...sections.flatMap(({ heading, paragraphs }) => [heading, ...paragraphs]),
];

const sectionCount = (page: Page) => page.getByRole('main').getByRole('heading', { level: 2 });

for (const { key, path, related, relatedPath } of PAGES) {
  test(`AC17 shows ${key} with its title, date and related page`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
    await expect(heading(page)).toHaveText(ES.pages[key].title);
    await expect(page).toHaveTitle(ES.pages[key].meta.title);
    await expect(page.getByRole('main').getByText(ES.common.updated)).toBeVisible();
    await expect(page.getByRole('main').locator('time')).toHaveAttribute(
      'datetime',
      /^\d{4}-\d{2}-\d{2}$/,
    );
    await page.getByRole('main').getByRole('link', { name: ES.common.footer[related] }).click();
    await expect(page).toHaveURL(relatedPath);
    await expect(heading(page)).toHaveText(ES.pages[related].title);
    await expect(page).toHaveTitle(ES.pages[related].meta.title);
  });

  test(`AC18 shows ${key} wholly in English, with the same sections`, async ({ page }) => {
    await page.goto(path);
    await expect(heading(page)).toHaveText(ES.pages[key].title);
    const count = await sectionCount(page).count();
    await chooseLanguage(page, 'en');
    await expect(heading(page)).toHaveText(EN.pages[key].title);
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(sectionCount(page)).toHaveCount(count);
    const main = page.getByRole('main');
    for (const text of shown(EN.pages[key])) await expect(main).toContainText(text);
    for (const text of [...shown(ES.pages[key]), ES.common.updated, ES.common.seeAlso]) {
      await expect(main).not.toContainText(text);
    }
  });
}

for (const from of ['/', '/favorites']) {
  test(`AC19 reaches every footer link with Tab from ${from}`, async ({ page }) => {
    await page.goto(from);
    await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
    await expect(heading(page)).toBeVisible();
    const labels = FOOTER.map((key) => ES.common.footer[key]);
    const footer = page.getByRole('contentinfo').getByRole('navigation');
    await expect(footer).toHaveAccessibleName(ES.common.footer.nav);
    await expect(footer.getByRole('link')).toHaveText(labels);
    const reached: string[] = [];
    for (let press = 0; press < 200 && reached.length < labels.length; press++) {
      await page.keyboard.press('Tab');
      const name = await page.evaluate(() =>
        document.activeElement?.closest('footer')
          ? document.activeElement.textContent?.trim()
          : undefined,
      );
      if (name) reached.push(name);
    }
    expect(reached).toEqual(labels);
  });
}

test('AC19 opens a footer page with the focus on its title and marks it as current', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  const link = page.getByRole('contentinfo').getByRole('link', { name: ES.common.footer.glossary });
  await link.focus();
  await page.keyboard.press('Enter');
  await expect(heading(page)).toHaveText(ES.pages.glossary.title);
  await expect(heading(page)).toBeFocused();
  await expect(link).toHaveAttribute('aria-current', 'page');
});

test('AC22 shows no cookie banner and creates no cookie for a new visitor', async ({
  page,
  context,
}) => {
  await page.route(
    (url) => url.hostname !== 'localhost',
    (route) => route.abort(),
  );
  for (const path of ['/', '/privacidad/', '/favorites']) {
    await page.goto(path);
    await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
    await expect(heading(page)).toBeVisible();
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('alertdialog')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /cookie|aceptar|rechazar/i })).toHaveCount(0);
    expect(await context.cookies()).toEqual([]);
  }
});
