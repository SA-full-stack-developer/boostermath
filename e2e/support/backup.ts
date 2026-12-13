import { Page, expect, test as base } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { button } from './own-list';

const PIXEL = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
export const PHOTO =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAE0lEQVR4nGP4z8DwnwGM/zMwAAAf7gP9NRsAMwAAAABJRU5ErkJggg==';
export const MARKUP = '<img src=x onerror="window.isInjected = true">';
export const CATALOG_PAGE = '/juegos/pokemon/30-aniversario/';
export const OWN_PAGE = '/juegos/mio/propia/';
export const ETB = 'ETB 9 sobres';
export const LIBRARY_KEY = 'boostermath.v2.library';
export const CALENDAR_KEY = 'boostermath.v2.calendar';
export const NEWS_KEY = 'boostermath.v2.news';
export const RATES_KEY = 'boostermath.v2.rates';
export const expansionKey = (id: string) => `boostermath.v2.expansion.${id}`;

export const FINDING = {
  productId: '30-aniversario/etb-9-sobres',
  shop: 'Tienda',
  price: 50,
  url: 'https://shop.test/etb',
  isAvailable: true,
  language: 'ES',
  notes: '',
  history: [],
};
const EMPTY = { seedRevision: 1, seedKeys: [], findings: [], products: {}, rates: {} };

const catalogData = {
  ...EMPTY,
  findings: [FINDING],
  products: { [FINDING.productId]: { isFavorite: true, notes: MARKUP, photo: PHOTO } },
};

const ownData = {
  ...EMPTY,
  products: {
    'propia/own-caja': {
      own: {
        name: MARKUP,
        packs: 10,
        pvp: null,
        extras: [],
        origin: '',
        language: 'ES',
        date: '',
        image: '',
      },
    },
  },
};
export const EXPANSIONS = { '30-aniversario': catalogData, propia: ownData };

export const SEED = {
  [LIBRARY_KEY]: {
    games: [{ id: 'mio', name: 'Mi juego', icon: '🔥', image: '' }],
    gameEdits: {},
    hiddenGames: [],
    expansions: [
      {
        id: 'propia',
        gameId: 'mio',
        name: MARKUP,
        query: 'propia',
        series: '',
        logo: '',
        releases: [],
        ideal: 6,
        max: 7.5,
        rates: {},
      },
    ],
    expansionEdits: { '30-aniversario': { name: 'Mi aniversario' } },
    game: '',
    expansion: '',
    lastExpansions: {},
    recentExpansions: [],
  },
  [expansionKey('30-aniversario')]: catalogData,
  [expansionKey('propia')]: ownData,
  [CALENDAR_KEY]: {
    mine: [{ id: 'm1', date: '2027-01-09', title: 'Recoger reserva', color: '#336699' }],
    hidden: [],
  },
  [NEWS_KEY]: { mine: [{ name: 'Mi tienda', url: 'https://shop.test/' }], hidden: [] },
  [RATES_KEY]: { edits: { CNY: 9 } },
};

export const test = base.extend<{ errors: string[] }>({
  errors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.route(
        (url) => url.hostname !== 'localhost',
        (route) => route.fulfill({ contentType: 'image/gif', body: PIXEL }),
      );
      await use(errors);
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

export const open = async (page: Page, path = '/data') => {
  await page.goto(path);
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  await page.waitForLoadState('networkidle');
};

export const openSeeded = async (
  page: Page,
  path = '/data',
  data: Record<string, unknown> = SEED,
) => {
  await page.addInitScript((entries) => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', 'yes');
    for (const [key, value] of Object.entries(entries)) {
      localStorage.setItem(key, JSON.stringify({ v: 1, data: value }));
    }
  }, data);
  await open(page, path);
};

export const everything = (page: Page) => page.evaluate(() => ({ ...localStorage }));

export const downloadWith = async (page: Page, action: () => Promise<void>) => {
  const [download] = await Promise.all([page.waitForEvent('download'), action()]);
  return {
    name: download.suggestedFilename(),
    text: readFileSync(await download.path(), 'utf8'),
  };
};

export const jsonFile = (content: string) => ({
  name: 'copia.json',
  mimeType: 'application/json',
  buffer: Buffer.from(content),
});

export const chooseFile = async (page: Page, content: string, name = 'Importar archivo') => {
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    button(page, name).click(),
  ]);
  await chooser.setFiles(jsonFile(content));
};

export const backupOf = (finding: object) =>
  JSON.stringify({
    format: 'boostermath-backup',
    version: 1,
    scope: 'all',
    exportedAt: 0,
    games: [],
    gameEdits: {},
    hiddenGames: [],
    expansions: [],
    expansionEdits: {},
    data: {
      '30-aniversario': { seedRevision: 1, seedKeys: [], findings: [finding], products: {} },
    },
    rates: {},
  });
