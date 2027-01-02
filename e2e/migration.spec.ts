import { Page, expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { readExpansion } from '@core/data/catalog/catalog';
import { navLink } from './support/nav';

const DONE = 'boostermath.v2.migration';
const SUMMARY = {
  findings: { joined: 61, discarded: 128 },
  marks: { joined: 27, discarded: 62 },
};
const readJson = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const catalogGames: { id: string; expansions: string[] }[] = readJson('public/data/games.json');
const catalog = catalogGames.flatMap(({ id, expansions }) =>
  expansions.map((file) => readExpansion(readJson(`public/data/${file}`), id)),
);

interface Backup {
  games: object[];
  exps: { id: string; name: string; game: string; csv: string; rev: number; finds: object[] }[];
}
const backup: Backup = readJson('old/nav_backup/boostermath-kz-v17.json');
const catalogIds = new Set(catalog.map((expansion) => expansion?.id));
const V17 = {
  ...Object.fromEntries(
    backup.exps.map((expansion) => [
      `boostermath.v1.s.${expansion.id}`,
      JSON.stringify({ ...expansion, seedRev: expansion.rev }),
    ]),
  ),
  'boostermath.v1.meta': JSON.stringify({
    games: backup.games,
    custom: backup.exps
      .filter(({ id }) => !catalogIds.has(id))
      .map(({ id, name, game, csv }) => ({ id, name, game, csv })),
  }),
};

const prepare = (page: Page, data: Record<string, string>) =>
  page.addInitScript((texts) => {
    if (localStorage.length) return;
    for (const [key, text] of Object.entries(texts)) localStorage.setItem(key, text);
  }, data);
const stored = (page: Page, prefix: string) =>
  page.evaluate(
    (start) =>
      Object.fromEntries(
        Object.entries({ ...localStorage }).filter(([key]) => key.startsWith(start)),
      ),
    prefix,
  ) as Promise<Record<string, string>>;
const waitUntilDone = (page: Page) =>
  expect.poll(() => page.evaluate((key) => localStorage.getItem(key), DONE)).not.toBeNull();

test('AC1 publishes one game, thirteen expansions and 278 identified products', () => {
  const ids = catalog.flatMap((expansion) => expansion?.products.map(({ id }) => id) ?? []);
  expect(catalogGames).toHaveLength(1);
  expect(catalog).not.toContain(null);
  expect(catalog).toHaveLength(13);
  expect(ids).toHaveLength(278);
  expect(new Set(ids).size).toBe(278);
});

test('AC7 AC10 migrates the v17 backup once, also with two tabs', async ({ page, context }) => {
  await prepare(page, V17);
  await page.goto('/');
  const second = await context.newPage();
  await second.goto('/');
  await waitUntilDone(page);
  expect(await stored(page, 'boostermath.v1.')).toEqual(V17);

  const saved = await stored(page, 'boostermath.v2.');
  expect(JSON.parse(saved[DONE]).data).toEqual(SUMMARY);
  const expansions = Object.entries(saved).filter(([key]) =>
    key.startsWith('boostermath.v2.expansion.'),
  );
  expect(expansions).toHaveLength(19);
  const before = backup.exps.reduce((total, { finds }) => total + finds.length, 0);
  const after = expansions.reduce(
    (total, [, text]) => total + JSON.parse(text).data.findings.length,
    0,
  );
  expect(after).toBe(before - 190);

  await page.reload();
  await page.waitForLoadState('networkidle');
  expect(await stored(page, 'boostermath.v2.')).toEqual(saved);
});

test('AC11 waits for the whole catalog and completes it on the next visit', async ({ page }) => {
  await prepare(page, V17);
  await page.route('**/data/gem-pack.json', (route) => route.abort());
  await page.goto('/nope');
  await page.waitForLoadState('networkidle');
  expect(await stored(page, 'boostermath.')).toEqual(V17);
  await page.unroute('**/data/gem-pack.json');
  await page.reload();
  await waitUntilDone(page);
});

test('AC11 leaves nothing without space and completes it when there is', async ({ page }) => {
  await prepare(page, { ...V17, filler: 'x'.repeat(4_700_000) });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('BoosterMath');
  expect(await stored(page, 'boostermath.')).toEqual(V17);
  await page.evaluate(() => localStorage.removeItem('filler'));
  await page.reload();
  await waitUntilDone(page);
});

test('AC12 downloads and writes nothing without old data', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(requests.filter((url) => url.includes('/data/'))).toEqual([]);
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test('AC16 shows the old calendar entries and sites and keeps the hidden ones', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date('2026-11-06T12:00:00'));
  await page.route('**/data/calendario.json', (route) =>
    route.fulfill({
      json: [
        { d: '2026-11-06', t: 'Dominio Delta' },
        { d: '2026-11-07', t: 'Caja especial' },
      ],
    }),
  );
  await page.route('**/data/noticias.json', (route) =>
    route.fulfill({
      json: [
        { n: 'Pokeguardian', u: 'https://www.pokeguardian.com/' },
        { n: 'Stock TCG', u: 'https://stocktcg.net/noticias' },
      ],
    }),
  );
  await prepare(page, {
    'boostermath.v1.cal': JSON.stringify({
      mine: [{ id: 'm1', d: '2026-11-09', t: 'Recoger reserva' }],
      hidden: ['s|2026-11-07|Caja especial'],
    }),
    'boostermath.v1.news': JSON.stringify({
      mine: [{ n: 'Mi tienda', u: 'https://shop.test/' }],
      hidden: ['https://stocktcg.net/noticias'],
    }),
  });
  await page.goto('/calendar');
  await waitUntilDone(page);
  const rows = page.getByRole('main').getByRole('listitem');
  await expect(rows).toHaveText([/Dominio Delta.*Catálogo/, /Recoger reserva.*Propia/]);
  await (await navLink(page, 'Noticias')).click();
  await expect(rows).toHaveText([/Pokeguardian.*Catálogo/, /Mi tienda.*Propia/]);
});
