import { AxeBuilder } from '@axe-core/playwright';
import { Page, expect, test as base } from '@playwright/test';
import { chooseLanguage } from './support/nav';
import { flipCard, productCard, unflipCard } from './support/card';
import { chooseGame, chosenGame, gamePicker, packLinks } from './support/home';

const GAME = '/?juego=pokemon';
const EXPANSION = '/juegos/pokemon/30-aniversario/';
const ETB = 'ETB 9 sobres';
const PIXEL = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');

const test = base.extend<{ errors: string[] }>({
  errors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
      });
      page.on('pageerror', (error) => errors.push(error.message));
      await page.route(
        (url) => url.hostname !== 'localhost',
        (route) => route.fulfill({ contentType: 'image/gif', body: PIXEL }),
      );
      await use(errors);
    },
    { auto: true },
  ],
});

const open = async (page: Page, path: string) => {
  await page.goto(path);
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  await page.waitForLoadState('networkidle');
};
const item = (page: Page, name: string) =>
  page
    .getByRole('listitem')
    .filter({ has: page.getByRole('heading', { level: 2, name, exact: true }) });
const price = (page: Page, name: string) =>
  item(page, name).getByRole('textbox', { name: `Precio en tienda (€) ${name}`, exact: true });
const result = (page: Page, name: string) => item(page, name).getByRole('status');
const extras = (page: Page, name: string) =>
  productCard(page, name).getByRole('button', { name: `Descontar los extras del precio ${name}` });
const heading = (page: Page) => page.getByRole('heading', { level: 1 });
const seed = (page: Page, data: Record<string, unknown>) =>
  page.addInitScript((entries) => {
    if (localStorage.length) return;
    for (const [key, value] of Object.entries(entries)) {
      localStorage.setItem(
        key,
        typeof value === 'string' ? value : JSON.stringify({ v: 1, data: value }),
      );
    }
  }, data);

const LIBRARY = {
  games: [],
  gameEdits: {},
  hiddenGames: [],
  expansions: [],
  expansionEdits: {},
  game: '',
  expansion: '',
  lastExpansions: {},
  recentExpansions: [],
};
const DATA = { seedRevision: 1, seedKeys: [], findings: [], products: {}, rates: {} };
const FIELDS = { packs: 2, pvp: null, extras: [], origin: '', language: 'ES', date: '', image: '' };

test('AC1 goes from the home to the 278 products', async ({ page, errors }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, '/');
  const links = packLinks(page);
  await expect(links).toHaveCount(13);
  let total = 0;
  for (let index = 0; index < 13; index++) {
    const href = await links.nth(index).getAttribute('href');
    await links.nth(index).click();
    await expect(page).toHaveURL(`${href}`);
    total += await page.locator('app-product-item').count();
    await page.goBack();
    await expect(chosenGame(page)).toHaveAccessibleName(/^Pokémon/);
  }
  expect(total).toBe(278);
  expect(errors).toEqual([]);
});

test('AC2 remembers the last expansion', async ({ page }) => {
  await open(page, EXPANSION);
  await page.reload();
  await expect(heading(page)).toContainText('30.º Aniversario');
  await open(page, GAME);
  await expect(
    page.getByRole('main').getByRole('link').filter({ hasText: 'Última visitada' }),
  ).toContainText('30.º Aniversario');
  await open(page, '/');
  await expect(page.getByRole('link', { name: /^Seguir con/ })).toHaveCount(0);
});

test('AC3 AC4 tells whether a price is worth it', async ({ page, errors }) => {
  await open(page, EXPANSION);
  await expect(result(page, ETB)).toContainText('Compra');
  await expect(result(page, ETB)).toContainText('5,24 €/sobre');
  await expect(result(page, ETB)).toContainText('al PVP');
  await expect(item(page, ETB)).toContainText(/Compra hasta\s*75,80 €/);
  await expect(item(page, ETB)).toContainText(/Máximo\s*84,80 €/);
  await expect(extras(page, ETB)).toHaveAttribute('aria-pressed', 'true');
  await price(page, ETB).fill('80');
  await expect(result(page, ETB)).toContainText('Aceptable');
  await expect(result(page, ETB)).toContainText('7,47 €/sobre');
  await expect(result(page, ETB)).toContainText('tu precio');
  await price(page, ETB).fill('17.99');
  await expect(result(page, ETB)).toHaveText(/^\s*Precio no válido/);
  await expect(result(page, ETB)).not.toContainText('€/sobre');
  await expect(price(page, ETB)).toHaveAttribute('aria-invalid', 'true');
  expect(errors).toEqual([]);
});

test('AC5 keeps the choice about the extras and the other data', async ({ page }) => {
  const id = '30-aniversario/etb-9-sobres';
  const key = 'boostermath.v2.expansion.30-aniversario';
  await seed(page, { [key]: { ...DATA, products: { [id]: { notes: 'Mi nota' } } } });
  await open(page, EXPANSION);
  await flipCard(page, ETB);
  await expect(item(page, ETB)).toContainText('Mi nota');
  await unflipCard(page, ETB);
  await extras(page, ETB).click();
  await expect(result(page, ETB)).toContainText('6,66 €/sobre');
  await page.reload();
  await expect(result(page, ETB)).toContainText('6,66 €/sobre');
  expect(
    await page.evaluate((name) => JSON.parse(localStorage.getItem(name) ?? '').data, key),
  ).toEqual({ ...DATA, products: { [id]: { notes: 'Mi nota', hasExtras: false } } });
});

test('AC6 keeps the limits and rejects a wrong one', async ({ page }) => {
  await open(page, EXPANSION);
  const max = page.getByRole('textbox', { name: 'Máximo' });
  const can = 'Minilata 2 sobres';
  await expect(result(page, can)).toContainText('Compra');
  const ideal = page.getByRole('textbox', { name: 'Ideal' });
  await max.fill('x');
  await expect(max).toHaveValue('8,00');
  await max.fill('0');
  await expect(page.getByText('Escribe un precio mayor que cero')).toBeHidden();
  await max.blur();
  await expect(page.getByText('Escribe un precio mayor que cero')).toBeVisible();
  await expect(max).toHaveAttribute('aria-invalid', 'true');
  await expect(result(page, can)).toContainText('Compra');
  await ideal.fill('9');
  await ideal.blur();
  await expect(page.getByText('El Ideal no puede ser mayor que el Máximo')).toBeVisible();
  await expect(result(page, can)).toContainText('Compra');
  await max.fill('6');
  await expect(ideal).toHaveValue('6,00');
  for (const isReloaded of [false, true]) {
    if (isReloaded) await page.reload();
    await expect(result(page, ETB)).toContainText('Compra');
    await expect(result(page, can)).toContainText('Caro');
  }
  await expect(max).toHaveValue('6,00');
});

test('AC7 shows each situation', async ({ page }) => {
  await seed(page, {
    'boostermath.v2.expansion.30-aniversario': {
      ...DATA,
      products: {
        '30-aniversario/a': { own: { ...FIELDS, name: 'Sin PVP' } },
        '30-aniversario/b': { own: { ...FIELDS, name: 'Sin nada', packs: 0 } },
      },
    },
  });
  await open(page, EXPANSION);
  const deck = 'Mazo de Combate Espeon o Umbreon ex';
  await expect(item(page, deck)).toContainText('PVP 34,99 €');
  await expect(result(page, deck)).toHaveText('');
  await price(page, deck).fill('39,95');
  await expect(result(page, deck)).toContainText('Aceptable');
  await expect(result(page, deck)).toContainText('+14 %');
  for (const name of ['Sin PVP', 'Sin nada']) {
    await expect(item(page, name)).toContainText('PVP desconocido');
    await expect(result(page, name)).toContainText('Escribe un precio');
    await price(page, name).fill('20');
  }
  await expect(result(page, 'Sin PVP')).toContainText('10,00 €/sobre');
  await expect(result(page, 'Sin nada')).toContainText('No se puede comparar');
});

test('AC8 converts with the rates of the user', async ({ page }) => {
  await seed(page, {
    'boostermath.v2.expansion.30-aniversario': { ...DATA, rates: { JPY: 100 } },
  });
  await open(page, EXPANSION);
  await expect(item(page, 'Caja 20 sobres JP')).toContainText('PVP 72,00 €');
  await expect(item(page, 'Caja 20 sobres CN')).toContainText('PVP 47,85 €');
});

test('AC9 shows what the user owns', async ({ page, errors }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const photo = `data:image/gif;base64,${PIXEL.toString('base64')}`;
  await seed(page, {
    'boostermath.v2.library': {
      ...LIBRARY,
      games: [{ id: 'mio', name: 'Mi juego', icon: '', image: '' }],
      expansions: [
        {
          id: 'mia',
          gameId: 'mio',
          name: 'Mi expansión',
          query: '',
          series: '',
          logo: '',
          releases: [],
          ideal: 6,
          max: 7.5,
          rates: {},
        },
      ],
    },
    'boostermath.v2.expansion.mia': {
      ...DATA,
      products: { 'mia/p': { own: { ...FIELDS, name: 'Mi producto' }, photo } },
    },
    'boostermath.v2.expansion.30-aniversario': {
      ...DATA,
      products: { '30-aniversario/etb-9-sobres': { edits: { name: 'Mi ETB' } } },
    },
  });
  await open(page, EXPANSION);
  await expect(item(page, 'Mi ETB')).toContainText('9 sobres');
  await page.getByRole('banner').getByRole('link', { name: 'BoosterMath' }).click();
  await chooseGame(page, 'Mi juego');
  await page.getByRole('main').getByRole('link', { name: 'Mi expansión' }).click();
  await expect(item(page, 'Mi producto').locator('app-picture img')).toHaveAttribute('src', photo);
  await expect(result(page, 'Mi producto')).toContainText('Escribe un precio');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  expect(errors).toEqual([]);
  await page.reload();
  await expect(heading(page)).toHaveText('Mi expansión');
});

test('AC9 hides the hidden games', async ({ page }) => {
  await seed(page, { 'boostermath.v2.library': { ...LIBRARY, hiddenGames: ['pokemon'] } });
  await page.goto(EXPANSION);
  await expect(heading(page)).toHaveText('Página no encontrada');
  await page.goto(GAME);
  await expect(page.getByRole('region', { name: 'Sobre vacío' })).toBeVisible();
  await expect(gamePicker(page)).toHaveCount(0);
});

test('AC10 tells which part is missing and recovers', async ({ page }) => {
  await page.route('**/data/gem-pack.json', (route) => route.abort());
  await open(page, '/nope');
  await expect(page.getByText('Alguna expansión no se ha podido cargar.')).toBeVisible();
  await page.getByRole('banner').getByRole('link', { name: 'BoosterMath' }).click();
  await expect(packLinks(page)).toHaveCount(12);
  await page.unroute('**/data/gem-pack.json');
  await page.getByRole('button', { name: 'Reintentar' }).click();
  await expect(packLinks(page)).toHaveCount(13);
  await expect(page.getByRole('button', { name: 'Reintentar' })).toHaveCount(0);
});

test('AC10 does not find an unknown game with a partial catalog', async ({ page }) => {
  await page.route('**/data/gem-pack.json', (route) => route.abort());
  await page.goto('/juegos/nope/x');
  await expect(page.getByText('Alguna expansión no se ha podido cargar.')).toBeVisible();
  await expect(heading(page)).toHaveText('Página no encontrada');
});

test('AC10 tells that the catalog failed and recovers', async ({ page }) => {
  await page.route('**/data/*.json', (route) => route.abort());
  await page.goto('/juegos/nope/x');
  await expect(page.getByText('No se ha podido cargar el catálogo.')).toBeVisible();
  await expect(heading(page)).toHaveText('Ahora no se puede mostrar esta página');
  await page.unroute('**/data/*.json');
  await page.getByRole('button', { name: 'Reintentar' }).click();
  await expect(heading(page)).toHaveText('Página no encontrada');
});

test('AC10 keeps working when it cannot save', async ({ page, errors }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError');
    };
  });
  await open(page, EXPANSION);
  const warning = page.getByText('no se pueden guardar en este navegador');
  await expect(warning).toHaveCount(0);
  await extras(page, ETB).click();
  await expect(warning).toBeVisible();
  await expect(result(page, ETB)).toContainText('6,66 €/sobre');
  expect(errors).toEqual([]);
});

test('AC10 does not write over damaged data', async ({ page }) => {
  const key = 'boostermath.v2.expansion.30-aniversario';
  await seed(page, { [key]: 'damaged' });
  await open(page, EXPANSION);
  await expect(page.getByText('no se pueden guardar en este navegador')).toBeVisible();
  const max = page.getByRole('textbox', { name: 'Máximo' });
  await max.focus();
  await page.keyboard.type('3');
  await expect(max).toHaveValue('8,00');
  await extras(page, ETB).click();
  await expect(extras(page, ETB)).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate((name) => localStorage.getItem(name), key)).toBe('damaged');
});

test('AC10 warns about a postponed migration', async ({ page }) => {
  await seed(page, { 'boostermath.v1.meta': '{' });
  await open(page, EXPANSION);
  await expect(page.getByText('siguen a salvo')).toBeVisible();
  await expect(item(page, ETB)).toBeVisible();
});

test('AC10 tells that something is empty', async ({ page }) => {
  await seed(page, {
    'boostermath.v2.library': {
      ...LIBRARY,
      games: [{ id: 'mio', name: 'Mi juego', icon: '', image: '' }],
      expansions: [
        {
          id: 'mia',
          gameId: 'pokemon',
          name: 'Vacía',
          query: '',
          series: '',
          logo: '',
          releases: [],
          ideal: 6,
          max: 7.5,
          rates: {},
        },
      ],
    },
  });
  await page.goto('/juegos/mio');
  await expect(page.getByText('todavía no tiene expansiones')).toBeVisible();
  await page.goto('/juegos/pokemon/mia');
  await expect(page.getByText('todavía no tiene productos')).toBeVisible();
});

for (const path of ['/juegos', '/juegos/nope', '/juegos/pokemon/nope', `${EXPANSION}nope`]) {
  test(`AC10 does not find ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(heading(page)).toHaveText('Página no encontrada');
  });
}

test('AC10 replaces a photo that does not load', async ({ page }) => {
  await page.route('**/etb-9-sobres.webp', (route) => route.abort());
  await open(page, EXPANSION);
  await item(page, ETB).scrollIntoViewIfNeeded();
  await expect(item(page, ETB).locator('app-picture')).toHaveText('Sin imagen');
  await expect(item(page, 'Booster Bundle 6 sobres').locator('app-picture img')).toBeVisible();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('AC11 reads the products and their prices', async ({ page }) => {
    await page.goto(EXPANSION);
    await expect(page.locator('app-product-item')).toHaveCount(41);
    await expect(item(page, ETB)).toContainText('5,24 €/sobre');
  });
});

test('AC12 changes to English without reloading', async ({ page, errors }) => {
  await open(page, EXPANSION);
  await price(page, ETB).fill('80');
  await chooseLanguage(page, 'en');
  await expect(result(page, ETB)).toContainText('Acceptable');
  await expect(result(page, ETB)).toContainText('7,47 €/booster');
  await expect(heading(page)).toContainText('Celebración 30.º Aniversario');
  await page.reload();
  await expect(result(page, ETB)).toContainText('Buy');
  await expect(page.locator('main')).not.toContainText('sobre del');
  expect(errors).toEqual([]);
});

test('AC13 works with the keyboard', async ({ page }) => {
  await open(page, EXPANSION);
  await page.getByRole('textbox', { name: 'Máximo' }).focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('searchbox', { name: 'Buscar producto' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('combobox', { name: 'Ordenar' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Filtros' })).toBeFocused();
  const first = 'Blíster 2 sobres (Knock Out)';
  const buttons = productCard(page, first).getByRole('button');
  const total = await buttons.count();
  for (let index = 0; index < total; index++) {
    await page.keyboard.press('Tab');
    await expect(buttons.nth(index)).toBeFocused();
    if (!(await buttons.nth(index).getAttribute('id'))?.endsWith(':extras')) continue;
    await page.keyboard.press('Space');
    await expect(extras(page, first)).toHaveAttribute('aria-pressed', 'false');
  }
  const corner = productCard(page, first).getByRole('button', {
    name: `Ver el reverso de ${first}`,
  });
  await expect(corner).toBeFocused();
  await expect(extras(page, first)).toHaveAttribute('aria-pressed', 'false');
  await page.keyboard.press('Tab');
  await expect(price(page, first)).toBeFocused();
  await page.keyboard.type('30');
  await expect(result(page, first)).toContainText('Caro');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Enter');
  await expect(productCard(page, first, 'back')).toBeVisible();
});

for (const path of ['/', GAME, EXPANSION]) {
  for (const width of [360, 1280]) {
    test(`AC13 fits and is accessible: ${path} in ${width} px`, async ({ page, errors }) => {
      await page.setViewportSize({ width, height: 800 });
      await open(page, path);
      await page.addStyleTag({ content: '* { letter-spacing: 0.12em !important }' });
      for (const summary of await page.locator('summary:visible').all()) await summary.click();
      for (const language of ['es', 'en'] as const) {
        await chooseLanguage(page, language);
        await expect(page.locator('html')).toHaveAttribute('lang', language);
        const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
        expect(scrollWidth).toBeLessThanOrEqual(width);
        const { violations } = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .analyze();
        expect(violations).toEqual([]);
      }
      expect(errors).toEqual([]);
    });
  }
}

test('the extras of the whole expansion are removed, kept after a reload and restored', async ({
  page,
  errors,
}) => {
  await open(page, EXPANSION);
  const all = (name: string) => page.getByRole('button', { name, exact: true });

  await all('Extras contados (todos)').click();
  await expect(extras(page, ETB)).toHaveAttribute('aria-pressed', 'false');

  await page.reload();
  await expect(extras(page, ETB)).toHaveAttribute('aria-pressed', 'false');

  await all('Extras no contados (todos)').click();
  await expect(extras(page, ETB)).toHaveAttribute('aria-pressed', 'true');
  await expect(all('Extras contados (todos)')).toBeVisible();
  expect(errors).toEqual([]);
});

for (const path of ['/#30-aniversario', '/index.html#30-aniversario']) {
  test(`the old link ${path} opens the page of its expansion`, async ({ page, errors }) => {
    await page.goto(path);
    await expect(page).toHaveURL(EXPANSION.replace(/\/$/, ''));
    await expect(heading(page)).toContainText('30');
    expect(errors).toEqual([]);
  });
}

test('an old link with an unknown id stays on the home page', async ({ page, errors }) => {
  await open(page, '/#nothing');
  await expect(gamePicker(page)).toBeVisible();
  await expect(page).toHaveURL('/#nothing');
  expect(errors).toEqual([]);
});
