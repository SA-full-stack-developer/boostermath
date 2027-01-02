import { Page, expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { SITE_PAGES, HOME_UPDATED } from '../src/app/core/seo/site-pages';
import { LANGUAGE_KEY } from './support/visual';
import { LIBRARY_KEY, RATES_KEY } from './support/backup';
import { recordShifts, shiftScore } from './support/layout-shift';

const EN = JSON.parse(readFileSync('src/app/core/i18n/en.json', 'utf8'));
const GAMES: { expansions: string[] }[] = JSON.parse(
  readFileSync('public/data/games.json', 'utf8'),
);
const LIMITS = Object.fromEntries(
  GAMES.flatMap(({ expansions }) => expansions).map((file) => [
    file.replace('.json', ''),
    { ideal: 100, max: 120 },
  ]),
);
const SAVED = {
  [LANGUAGE_KEY]: 'en',
  [LIBRARY_KEY]: {
    games: [],
    gameEdits: {},
    hiddenGames: [],
    expansions: [],
    expansionEdits: LIMITS,
    game: '',
    expansion: '',
    lastExpansions: {},
    recentExpansions: [],
  },
  [RATES_KEY]: { edits: { CNY: 9 } },
};

test.use({ viewport: { width: 412, height: 823 }, isMobile: true, hasTouch: true });

test.beforeEach(async ({ page }) => {
  await page.route(
    (url) => url.hostname !== 'localhost',
    (route) => route.abort(),
  );
});

test('[perf-movil] AC1 shows the saved language, limits and rates without jumping', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript((saved) => {
    for (const [key, data] of Object.entries(saved)) {
      localStorage.setItem(key, JSON.stringify({ v: 1, data }));
    }
  }, SAVED);
  await recordShifts(page);
  await page.goto('/tools');
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  await page.waitForLoadState('networkidle');
  const main = page.getByRole('main');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(EN.common.tools);
  await expect(main.getByRole('textbox', { name: 'CNY', exact: true })).toHaveValue('9');
  await expect(main).toContainText('120,00');
  expect(await shiftScore(page)).toBeLessThanOrEqual(0.1);
  expect(errors).toEqual([]);
});

test('[perf-movil] AC2 serves the tool already painted and outside the search engines', async ({
  request,
}) => {
  const response = await request.get('/tools');
  expect(response.status()).toBe(200);
  expect(new URL(response.url()).pathname).toBe('/tools/');
  expect(response.headers()['content-encoding']).toBe('gzip');
  const body = await response.text();
  expect(body).toMatch(/<h1[\s>]/);
  expect(body).toContain('app-tools-calculator');
  expect(body).toMatch(/<meta name="robots" content="noindex/);
  expect(body).not.toContain('rel="canonical"');
  const { expectedPages, readCatalog, sitemapXml } = await import('../tools/seo/site.mjs');
  const sitemap = sitemapXml(expectedPages(readCatalog(), SITE_PAGES, HOME_UPDATED));
  expect(sitemap).toContain('/metodologia');
  expect(sitemap).not.toContain('/tools');
});

const openBeforeTheApp = async (page: Page) => {
  let release: () => void = () => undefined;
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/*.js', async (route) => {
    await held;
    await route.continue();
  });
  await page.goto('/tools', { waitUntil: 'commit' });
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('contentinfo')).toBeAttached();
  return async () => {
    release();
    await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
    await page.waitForLoadState('networkidle');
  };
};

test('[perf-movil] AC1 keeps what is written before the app starts', async ({ page }) => {
  const start = await openBeforeTheApp(page);
  const main = page.getByRole('main');
  const field = (name: string) => main.getByRole('textbox', { name, exact: true });
  const written = {
    Sobres: '9',
    'Precio €': '67,50',
    Importe: '30',
    CNY: '9',
    JPY: '150',
    KRW: '1.400',
    TWD: '35',
    HKD: '8',
  };
  for (const [name, text] of Object.entries(written)) {
    await field(name).fill(text);
    await field(name).blur();
  }
  const currency = main.getByRole('combobox', { name: 'Moneda' });
  await currency.selectOption('JPY');
  await start();
  for (const [name, text] of Object.entries(written)) {
    await expect.soft(field(name), name).toHaveValue(text);
  }
  await expect.soft(currency).toHaveValue('JPY');
  await expect.soft(main.getByRole('status').filter({ hasText: '€/sobre' })).toContainText('7,50');
  await expect.soft(main.getByTestId('converter-result')).toContainText('0,20');
  await page.reload();
  for (const name of ['CNY', 'JPY', 'KRW', 'TWD', 'HKD'] as const) {
    await expect.soft(field(name), `${name} saved`).toHaveValue(written[name]);
  }
});

test('[perf-movil] AC1 opens the expansions pressed before the app starts', async ({ page }) => {
  const start = await openBeforeTheApp(page);
  const trigger = page.getByRole('main').getByRole('button', { name: /^Expansión / });
  await trigger.click();
  await start();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
});
