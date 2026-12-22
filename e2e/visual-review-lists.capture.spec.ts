import { Page, expect, test } from '@playwright/test';
import { button, dialog } from './support/own-list';
import { LANGUAGE_KEY, THEMES, Theme, useTheme } from './support/visual';

const put = (page: Page, key: string, data: object) =>
  page.addInitScript(
    ([name, value]) => localStorage.setItem(name as string, JSON.stringify({ v: 1, data: value })),
    [key, { mine: [], hidden: [], ...data }],
  );

type Language = 'es' | 'en';
const FOLDER = '02-DOCS/wiki/sdd/verifications/visual-review-lists';
const SCREENS = [
  { width: 320, height: 640 },
  { width: 360, height: 740 },
  { width: 1280, height: 800 },
];
const COLORS = ['#0f766e', '#b91c1c', '#7c3aed', '#1d4ed8', '#a16207'];
const SEPTEMBER = [3, 4, 16, 20].flatMap((date, index) =>
  Array.from({ length: [3, 4, 19, 1][index] }, (_, entry) => ({
    d: `2026-09-${String(date).padStart(2, '0')}`,
    t: `Evento ${date}-${entry + 1}`,
    c: COLORS[entry % COLORS.length],
  })),
);
const NEWS = [
  { n: 'Pokeguardian', u: 'https://www.pokeguardian.com/' },
  { n: 'Stock TCG', u: 'https://stocktcg.net/noticias' },
];

const calendar = async (page: Page) => {
  await page.route('**/data/calendario.json', (route) => route.fulfill({ json: SEPTEMBER }));
  await put(page, 'boostermath.v2.calendar', {
    mine: [{ id: 'm1', date: '2026-09-16', title: 'Mi quedada', color: '#7c3aed' }],
  });
  await page.goto('/calendar');
  await page.waitForLoadState('networkidle');
};
const sixteenth = async (page: Page) => {
  const cell = page.getByRole('table').getByRole('button', { name: /\b16\b/ });
  await expect(async () => {
    await cell.click();
    await expect(cell).toHaveAttribute('aria-pressed', 'true', { timeout: 500 });
  }).toPass();
};
const news = async (page: Page, sites: object[], mine: object[]) => {
  await page.route('**/data/noticias.json', (route) => route.fulfill({ json: sites }));
  await put(page, 'boostermath.v2.news', { mine });
  await page.goto('/news');
  await page.waitForLoadState('networkidle');
};

const SHOTS = {
  'calendario-mes': calendar,
  'calendario-dia': async (page: Page) => {
    await calendar(page);
    await sixteenth(page);
    await expect(page.locator('summary')).toBeVisible();
  },
  'calendario-dia-desplegado': async (page: Page) => {
    await calendar(page);
    await sixteenth(page);
    await page.locator('summary').click();
    await expect(page.locator('details[open]')).toBeVisible();
  },
  noticias: (page: Page) => news(page, NEWS, [{ name: 'Mi tienda', url: 'https://shop.test/' }]),
  'noticias-vacia': (page: Page) => news(page, [], []),
  'ventana-noticias': async (page: Page) => {
    await news(page, NEWS, []);
    await button(page, 'Añadir').or(button(page, 'Add')).click();
    await expect(dialog(page)).toBeVisible();
  },
  'ventana-calendario': async (page: Page) => {
    await calendar(page);
    await button(page, 'Añadir').or(button(page, 'Add')).click();
    await expect(dialog(page)).toBeVisible();
  },
};

for (const { width, height } of SCREENS) {
  for (const theme of THEMES) {
    for (const language of ['es', 'en'] as Language[]) {
      test.describe(`lists ${width} px, ${theme}, ${language}`, () => {
        test.use({ viewport: { width, height } });
        for (const [name, show] of Object.entries(SHOTS)) {
          test(`captura ${name}`, async ({ page }) => {
            await useTheme(page, theme as Theme);
            await page.addInitScript(
              ([key, value]) => localStorage.setItem(key, JSON.stringify({ v: 1, data: value })),
              [LANGUAGE_KEY, language],
            );
            await page.clock.setFixedTime(new Date('2026-09-16T12:00:00'));
            await show(page);
            await page.screenshot({
              path: `${FOLDER}/${name}-${theme}-${width}-${language}.png`,
              fullPage: !name.startsWith('ventana'),
            });
          });
        }
      });
    }
  }
}
