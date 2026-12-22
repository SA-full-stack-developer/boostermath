import { Page, expect, test } from '@playwright/test';
import { audit, dialog } from './support/own-list';
import { LANGUAGE_KEY, THEMES, Theme, useTheme } from './support/visual';

const put = (page: Page, key: string, data: object) =>
  page.addInitScript(
    ([name, value]) => localStorage.setItem(name as string, JSON.stringify({ v: 1, data: value })),
    [key, { mine: [], hidden: [], ...data }],
  );

type Language = 'es' | 'en';
const LANGUAGES: Language[] = ['es', 'en'];
const WIDTHS = [320, 360, 1280];
const LABEL = { es: { add: 'Añadir', save: 'Guardar' }, en: { add: 'Add', save: 'Save' } };

const NEWS = [
  { n: 'Pokeguardian', u: 'https://www.pokeguardian.com/' },
  { n: 'Stock TCG', u: 'https://stocktcg.net/noticias' },
];
const COLORS = ['#0f766e', '#b91c1c', '#7c3aed', '#1d4ed8', '#a16207'];
const CROWDED = Array.from({ length: 19 }, (_, index) => ({
  d: '2026-09-16',
  t: `Evento 16-${index + 1}`,
  c: COLORS[index % COLORS.length],
}));

const start = async (
  page: Page,
  { width, theme, language }: { width: number; theme: Theme; language: Language },
) => {
  await page.setViewportSize({ width, height: 800 });
  await useTheme(page, theme);
  await page.addInitScript(
    ([key, value]) => localStorage.setItem(key, JSON.stringify({ v: 1, data: value })),
    [LANGUAGE_KEY, language],
  );
  await page.clock.setFixedTime(new Date('2026-09-16T12:00:00'));
};

const SCREENS = {
  'the calendar month': async (page: Page) => {
    await page.route('**/data/calendario.json', (route) => route.fulfill({ json: CROWDED }));
    await put(page, 'boostermath.v2.calendar', {
      mine: [{ id: 'm1', date: '2026-09-04', title: 'Propia', color: '#7c3aed' }],
    });
    await page.goto('/calendar');
  },
  'the calendar day, folded': async (page: Page) => {
    await SCREENS['the calendar month'](page);
    await page
      .getByRole('table')
      .getByRole('button', { name: /\b16\b/ })
      .click();
    await expect(page.locator('summary')).toBeVisible();
  },
  'the calendar day, open': async (page: Page) => {
    await SCREENS['the calendar day, folded'](page);
    await page.locator('summary').click();
    await expect(page.locator('details[open]')).toBeVisible();
  },
  'the news': async (page: Page) => {
    await page.route('**/data/noticias.json', (route) => route.fulfill({ json: NEWS }));
    await put(page, 'boostermath.v2.news', {
      mine: [{ name: 'Mi tienda', url: 'https://shop.test/' }],
      hidden: [NEWS[1].u],
    });
    await page.goto('/news');
  },
  'the empty news': async (page: Page) => {
    await page.route('**/data/noticias.json', (route) => route.fulfill({ json: [] }));
    await page.goto('/news');
  },
};

for (const width of WIDTHS) {
  for (const theme of THEMES) {
    for (const language of LANGUAGES) {
      for (const [name, show] of Object.entries(SCREENS)) {
        test(`5b-14 ${name} passes the audit at ${width} px, ${theme}, ${language}`, async ({
          page,
        }) => {
          await start(page, { width, theme, language });
          await show(page);
          await page.waitForLoadState('networkidle');
          await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible();
          await audit(page, width);
        });
      }

      for (const [name, path] of [
        ['calendar', '/calendar'],
        ['news', '/news'],
      ]) {
        test(`5b-14 the ${name} window with errors passes the audit at ${width} px, ${theme}, ${language}`, async ({
          page,
        }) => {
          await start(page, { width, theme, language });
          await page.route('**/data/noticias.json', (route) => route.fulfill({ json: NEWS }));
          await page.route('**/data/calendario.json', (route) => route.fulfill({ json: CROWDED }));
          await page.goto(path);
          await page.waitForLoadState('networkidle');
          await page.getByRole('button', { name: LABEL[language].add, exact: true }).click();
          await dialog(page)
            .getByRole('button', { name: LABEL[language].save, exact: true })
            .click();
          await expect(dialog(page).locator('[aria-invalid="true"]').first()).toBeVisible();
          await audit(page, width);
        });
      }
    }
  }
}
