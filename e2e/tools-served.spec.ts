import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { SITE_PAGES, HOME_UPDATED } from '../src/app/core/seo/site-pages';
import { LANGUAGE_KEY } from './support/visual';
import { LIBRARY_KEY, RATES_KEY } from './support/backup';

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
    const vitals = { cls: 0 };
    Object.assign(window, { vitals });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const shift = entry as PerformanceEntry & { value: number; hadRecentInput: boolean };
        if (!shift.hadRecentInput) vitals.cls += shift.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  }, SAVED);
  await page.goto('/tools');
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  await page.waitForLoadState('networkidle');
  const main = page.getByRole('main');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(EN.common.tools);
  await expect(main.getByRole('textbox', { name: 'CNY', exact: true })).toHaveValue('9');
  await expect(main).toContainText('120,00');
  const cls = await page.evaluate(
    () => (window as unknown as { vitals: { cls: number } }).vitals.cls,
  );
  expect(cls).toBeLessThanOrEqual(0.1);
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
