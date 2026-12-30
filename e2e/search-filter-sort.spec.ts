import { Locator, Page, expect, test as base } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { chooseLanguage } from './support/nav';
import { closeFilters, filtersDialog, filtersToggle, openFilters } from './support/filters';
import { cardDialog, findingsButton, flipCard, openFindings } from './support/card';

const PIXEL = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
const MINE = '/juegos/mio/mia/';
const OTHER = '/juegos/mio/otra/';
const POKEMON_30 = '/juegos/pokemon/30-aniversario/';
const FILTERS_KEY = 'boostermath.v2.list-filters';
const NO_RESULTS = 'Ningún producto coincide con la búsqueda o los filtros';
const NO_FILTER = {
  sort: 'list',
  statuses: [],
  languages: [],
  packs: [],
  extras: [],
  verdicts: [],
  releases: [],
  pvp: {},
  perPack: {},
};
const SORTS = [
  'Orden de la lista',
  'Mejor €/sobre primero',
  'Peor €/sobre primero',
  '€/sobre según PVP',
  'PVP menor primero',
  'PVP mayor primero',
  'Menos sobres primero',
  'Más sobres primero',
  'Nombre A-Z',
  'Salida: más antiguos primero',
  'Salida: más recientes primero',
  'Prioridad de favoritos',
];

const extra = (description: string) => ({ description, values: [{ euros: 0 }] });
const product = (name: string, fields: Record<string, unknown> = {}) => ({
  name,
  packs: 1,
  pvp: null,
  extras: [],
  origin: '',
  language: 'ES',
  date: '',
  image: '',
  ...fields,
});
const euros = (amount: number) => ({ amount, currency: 'EUR' });

const ELITE = product('Caja de élite', { packs: 36, pvp: euros(180) });
const SINGLE = product('Sobre suelto', { packs: 1, pvp: euros(9) });
const TIN = product('Colección japonesa', {
  packs: 0,
  language: 'JP',
  extras: [extra('Moneda'), extra('Tapete')],
});

type Fields = ReturnType<typeof product>;
type Entry = Fields | [Fields, Record<string, unknown>];

const slug = (name: string) => `own-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
const idOf = (expansion: string, fields: Fields) => `${expansion}/${slug(fields.name)}`;
const finding = (fields: Fields, price: number, isAvailable = true) => ({
  productId: idOf('mia', fields),
  shop: `Tienda ${price}`,
  price,
  url: '',
  isAvailable,
  language: '',
  notes: '',
  history: [],
});
const expansionData = (id: string, entries: Entry[], findings: unknown[] = []) => ({
  seedRevision: 1,
  seedKeys: [],
  findings,
  rates: {},
  products: Object.fromEntries(
    entries.map((entry) => {
      const [own, marks] = Array.isArray(entry) ? entry : [entry, {}];
      return [idOf(id, own), { own, ...marks }];
    }),
  ),
});
const expansion = (id: string, name: string) => ({
  id,
  gameId: 'mio',
  name,
  query: name,
  series: '',
  logo: '',
  releases: [],
  ideal: 6,
  max: 7.5,
  rates: {},
});
const LIBRARY = {
  games: [{ id: 'mio', name: 'Mi juego', icon: '🔥', image: '' }],
  gameEdits: {},
  hiddenGames: [],
  expansions: [expansion('mia', 'Mi expansión'), expansion('otra', 'Otra expansión')],
  expansionEdits: {},
  game: '',
  expansion: '',
  lastExpansions: {},
  recentExpansions: [],
};

const test = base.extend<{ errors: string[] }>({
  errors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('console', (message) => {
        const isOwnPage = /^\/(juegos\/[^.]*|favorites|wishlist|obtained)\/?$/.test(
          new URL(message.location().url, 'http://localhost').pathname,
        );
        if (message.type() === 'error' && !isOwnPage) errors.push(message.text());
      });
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

const seed = (
  page: Page,
  {
    products = [],
    findings = [],
    others = [],
    filter,
    favorite,
  }: {
    products?: Entry[];
    findings?: unknown[];
    others?: Entry[];
    filter?: object;
    favorite?: object;
  },
) =>
  page.addInitScript(
    (entries) => {
      if (localStorage.length) return;
      for (const [key, data] of entries) {
        localStorage.setItem(key as string, JSON.stringify({ v: 1, data }));
      }
    },
    [
      ['boostermath.v2.library', LIBRARY],
      ['boostermath.v2.expansion.mia', expansionData('mia', products, findings)],
      ['boostermath.v2.expansion.otra', expansionData('otra', others)],
      ...(filter || favorite
        ? [
            [
              FILTERS_KEY,
              {
                expansion: { ...NO_FILTER, ...filter },
                favorite: { ...NO_FILTER, ...favorite },
                wished: NO_FILTER,
                obtained: NO_FILTER,
              },
            ],
          ]
        : []),
    ],
  );
const open = async (page: Page, path = MINE) => {
  await page.goto(path);
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  await page.waitForLoadState('networkidle');
};
const stored = async (page: Page) =>
  JSON.parse((await page.evaluate((key) => localStorage.getItem(key), FILTERS_KEY)) ?? '{}').data;

const main = (page: Page) => page.getByRole('main');
const headings = (page: Page) => main(page).locator(':is(h2, h3):not(dialog *)');
const count = (page: Page) =>
  main(page)
    .getByRole('status')
    .filter({ hasText: /producto/ });
const search = (page: Page) => main(page).getByRole('searchbox', { name: 'Buscar producto' });
const sort = (page: Page) => main(page).getByRole('combobox', { name: 'Ordenar' });
const panel = filtersToggle;
const group = (page: Page, name: string) =>
  filtersDialog(page).getByRole('group', { name, exact: true });
const option = (page: Page, groupName: string, name: string) =>
  group(page, groupName).getByRole('button', { name, exact: true });
const optionNames = (page: Page, groupName: string) => group(page, groupName).getByRole('button');
const clearAll = (page: Page) => main(page).getByRole('button', { name: 'Quitar filtros' });
const addProduct = async (page: Page, name: string) => {
  await main(page).getByRole('button', { name: 'Añadir producto' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Nombre', { exact: true }).fill(name);
  await dialog.getByLabel('Sobres', { exact: true }).fill('1');
  await dialog.getByRole('button', { name: 'Guardar' }).click();
  await dialog.getByRole('button', { name: 'Cancelar' }).click();
  await expect(dialog).toHaveCount(0);
};

test('AC1 AC2 searches by name without accents and empties the search', async ({ page }) => {
  await seed(page, { products: [ELITE, SINGLE] });
  await open(page);
  await expect(count(page)).toHaveText('2 productos');
  await expect(clearAll(page)).toHaveCount(0);
  const clearSearch = main(page).getByRole('button', { name: 'Vaciar búsqueda' });
  await expect(clearSearch).toHaveCount(0);
  await search(page).fill('  ÉLITE ');
  await expect(headings(page)).toHaveText([ELITE.name]);
  await expect(count(page)).toHaveText('1 de 2 productos');
  await search(page).fill('   ');
  await expect(count(page)).toHaveText('2 productos');
  await expect(clearAll(page)).toHaveCount(0);
  await clearSearch.click();
  await expect(search(page)).toHaveValue('');
  await expect(search(page)).toBeFocused();
  await expect(headings(page)).toHaveText([ELITE.name, SINGLE.name]);
  await expect(count(page)).toHaveText('2 productos');
  await search(page).pressSequentially('elite');
  await expect(count(page)).toHaveText('1 de 2 productos');
  for (let key = 0; key < 5; key++) await search(page).press('Backspace');
  await expect(count(page)).toHaveText('2 productos');
});

test('AC3 offers only the languages of the list and takes any of them', async ({ page }) => {
  await seed(page, { products: [SINGLE, TIN] });
  await open(page);
  await expect(filtersDialog(page)).toBeHidden();
  await panel(page).click();
  await expect(filtersDialog(page)).toBeVisible();
  await closeFilters(page);
  await openFilters(page);
  await expect(optionNames(page, 'Idioma')).toHaveText(['Español', 'Japonés']);
  await option(page, 'Idioma', 'Español').click();
  await option(page, 'Idioma', 'Japonés').click();
  await expect(headings(page)).toHaveText([SINGLE.name, TIN.name]);
  await expect(count(page)).toHaveText('2 de 2 productos');
  await option(page, 'Idioma', 'Español').click();
  await expect(option(page, 'Idioma', 'Español')).toHaveAttribute('aria-pressed', 'false');
  await expect(option(page, 'Idioma', 'Japonés')).toHaveAttribute('aria-pressed', 'true');
  await expect(headings(page)).toHaveText([TIN.name]);
});

test('AC4 narrows by number of boosters', async ({ page }) => {
  await seed(page, { products: [ELITE, SINGLE, TIN] });
  await open(page);
  await openFilters(page);
  await expect(optionNames(page, 'Sobres')).toHaveText(['Sin sobres', '1 sobre', '36 sobres']);
  for (const [name, expected] of [
    ['Sin sobres', TIN.name],
    ['1 sobre', SINGLE.name],
    ['36 sobres', ELITE.name],
  ]) {
    await option(page, 'Sobres', name).click();
    await expect(headings(page)).toHaveText([expected]);
    await option(page, 'Sobres', name).click();
  }
  await option(page, 'Sobres', 'Sin sobres').click();
  await option(page, 'Sobres', '1 sobre').click();
  await expect(headings(page)).toHaveText([SINGLE.name, TIN.name]);
});

test('AC5 narrows by marks and asks for all the chosen ones', async ({ page }) => {
  await seed(page, {
    products: [
      [ELITE, { isFavorite: true, isWished: true }],
      [SINGLE, { isFavorite: true }],
      [TIN, { isObtained: true }],
    ],
  });
  await open(page);
  await openFilters(page);
  await expect(optionNames(page, 'Estado')).toHaveText([
    'Favoritos',
    'Wishlist',
    'Obtenidos',
    'Con hallazgos',
    'Disponible',
    'Dentro del ideal',
  ]);
  await option(page, 'Estado', 'Favoritos').click();
  await expect(headings(page)).toHaveText([ELITE.name, SINGLE.name]);
  await option(page, 'Estado', 'Wishlist').click();
  await expect(headings(page)).toHaveText([ELITE.name]);
  await option(page, 'Estado', 'Favoritos').click();
  await option(page, 'Estado', 'Wishlist').click();
  await option(page, 'Estado', 'Obtenidos').click();
  await expect(headings(page)).toHaveText(['Obtenidos', TIN.name]);
});

test('AC6 tells apart having findings and having one available', async ({ page }) => {
  await seed(page, {
    products: [ELITE, SINGLE, TIN],
    findings: [finding(SINGLE, 8, false), finding(TIN, 12)],
  });
  await open(page);
  await openFilters(page);
  await option(page, 'Estado', 'Con hallazgos').click();
  await expect(headings(page)).toHaveText([SINGLE.name, TIN.name]);
  await option(page, 'Estado', 'Disponible').click();
  await expect(headings(page)).toHaveText([TIN.name]);
});

test('AC7 keeps what is within the ideal and follows the limits', async ({ page }) => {
  await seed(page, { products: [ELITE, SINGLE] });
  await open(page);
  await openFilters(page);
  await option(page, 'Estado', 'Dentro del ideal').click();
  await expect(headings(page)).toHaveText([ELITE.name]);
  const ideal = main(page).getByRole('textbox', { name: 'Ideal' });
  await closeFilters(page);
  await ideal.fill('2');
  await ideal.press('Tab');
  await expect(headings(page)).toHaveCount(0);
  await expect(count(page)).toHaveText('0 de 2 productos');
});

test('AC8 applies the search, a filter and a sort at once', async ({ page }) => {
  const big = product('Caja grande', { packs: 36 });
  const small = product('Caja pequeña', { packs: 6 });
  const japanese = product('Caja japonesa', { packs: 20, language: 'JP' });
  await seed(page, { products: [big, SINGLE, japanese, small] });
  await open(page);
  await search(page).fill('caja');
  await openFilters(page);
  await option(page, 'Idioma', 'Español').click();
  await closeFilters(page);
  await sort(page).selectOption({ label: 'Menos sobres primero' });
  await expect(headings(page)).toHaveText([small.name, big.name]);
  await expect(count(page)).toHaveText('2 de 4 productos');
});

test('AC9 offers the twelve sorts and leaves what has no value at the end', async ({ page }) => {
  await seed(page, { products: [TIN, ELITE, SINGLE] });
  await open(page);
  await expect(sort(page).getByRole('option')).toHaveText(SORTS);
  await sort(page).selectOption({ label: 'Mejor €/sobre primero' });
  await expect(headings(page)).toHaveText([ELITE.name, SINGLE.name, TIN.name]);
  await sort(page).selectOption({ label: 'Peor €/sobre primero' });
  await expect(headings(page)).toHaveText([SINGLE.name, ELITE.name, TIN.name]);
  await sort(page).selectOption({ label: 'Orden de la lista' });
  await expect(headings(page)).toHaveText([TIN.name, ELITE.name, SINGLE.name]);
});

test('AC10 AC11 sorts inside each block and leaves the obtained at the end', async ({ page }) => {
  const [a, b, c, d] = ['Alfa', 'Beta', 'Gamma', 'Delta'].map((name) => product(name));
  await seed(page, {
    products: [c, [d, { isObtained: true }], b, [a, { isObtained: true }]],
  });
  await open(page);
  await expect(headings(page)).toHaveText(['Gamma', 'Beta', 'Obtenidos', 'Delta', 'Alfa']);
  await sort(page).selectOption({ label: 'Nombre A-Z' });
  await expect(headings(page)).toHaveText(['Beta', 'Gamma', 'Obtenidos', 'Alfa', 'Delta']);
});

test('AC13 counts the filters and removes them keeping the sort', async ({ page }) => {
  await seed(page, { products: [ELITE, SINGLE, TIN] });
  await open(page);
  await expect(panel(page)).toHaveAccessibleName('Filtros');
  await sort(page).selectOption({ label: 'Nombre A-Z' });
  await openFilters(page);
  await option(page, 'Idioma', 'Español').click();
  await option(page, 'Sobres', '1 sobre').click();
  await expect(panel(page)).toHaveAccessibleName('Filtros: 2');
  await closeFilters(page);
  await search(page).fill('sobre');
  await clearAll(page).click();
  await expect(search(page)).toBeFocused();
  await expect(search(page)).toHaveValue('');
  await expect(panel(page)).toHaveAccessibleName('Filtros');
  await expect(filtersDialog(page).locator('[aria-pressed="true"]')).toHaveCount(0);
  await expect(clearAll(page)).toHaveCount(0);
  await expect(sort(page)).toHaveValue('name');
  await expect(headings(page)).toHaveText([ELITE.name, TIN.name, SINGLE.name]);
});

test('AC14 says that nothing matches and offers to remove the filters', async ({ page }) => {
  await seed(page, { products: [ELITE, SINGLE] });
  await open(page);
  await expect(page.getByText(NO_RESULTS)).toHaveCount(0);
  await search(page).fill('nada');
  await expect(page.getByText(NO_RESULTS)).toBeVisible();
  await expect(count(page)).toHaveText('0 de 2 productos');
  await expect(headings(page)).toHaveCount(0);
  await clearAll(page).click();
  await expect(page.getByText(NO_RESULTS)).toHaveCount(0);
  await expect(headings(page)).toHaveCount(2);
});

test('AC16 remembers sort and filters, not the search', async ({ page }) => {
  await seed(page, { products: [SINGLE, ELITE, TIN], others: [SINGLE, ELITE] });
  await open(page);
  await sort(page).selectOption({ label: 'Nombre A-Z' });
  await openFilters(page);
  await option(page, 'Idioma', 'Español').click();
  await closeFilters(page);
  await search(page).fill('caja');
  await expect(headings(page)).toHaveText([ELITE.name]);
  await page.reload();
  await expect(search(page)).toHaveValue('');
  await expect(sort(page)).toHaveValue('name');
  await expect(panel(page)).toHaveAccessibleName('Filtros: 1');
  await expect(headings(page)).toHaveText([ELITE.name, SINGLE.name]);
  await open(page, OTHER);
  await expect(sort(page)).toHaveValue('name');
  await expect(panel(page)).toHaveAccessibleName('Filtros: 1');
  await expect(headings(page)).toHaveText([ELITE.name, SINGLE.name]);
  expect(await stored(page)).toEqual({
    expansion: { ...NO_FILTER, sort: 'name', languages: ['ES'] },
    favorite: NO_FILTER,
    wished: NO_FILTER,
    obtained: NO_FILTER,
  });
});

test('AC16 empties the search when going straight to another expansion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await seed(page, { products: [SINGLE, ELITE], others: [SINGLE, ELITE] });
  await open(page, '/?juego=mio');
  await main(page).getByRole('link', { name: 'Mi expansión' }).click();
  await expect(search(page)).toBeVisible();
  await page.getByRole('link', { name: 'BoosterMath' }).first().click();
  await main(page)
    .getByRole('button', { name: /^Mi juego/ })
    .click();
  await main(page).getByRole('link', { name: 'Otra expansión' }).click();
  await search(page).fill('caja');
  await page.evaluate(() => history.go(-2));
  await expect(page).toHaveURL(/\/juegos\/mio\/mia/);
  await expect(search(page)).toHaveValue('');
  await expect(headings(page)).toHaveCount(2);
});

test('AC16 applies what is saved over a published expansion', async ({ page }) => {
  await seed(page, { filter: { sort: 'name' } });
  await open(page, POKEMON_30);
  await expect(sort(page)).toHaveValue('name');
  const names = await headings(page).allTextContents();
  expect(names).toEqual([...names].sort(new Intl.Collator('es').compare));
  await expect(count(page)).toHaveText(`${names.length} productos`);
});

test('AC16b ignores a saved option that the list does not offer', async ({ page }) => {
  await seed(page, {
    products: [SINGLE, TIN],
    others: [ELITE, SINGLE],
    filter: { languages: ['JP'] },
  });
  await open(page, OTHER);
  await expect(panel(page)).toHaveAccessibleName('Filtros');
  await expect(count(page)).toHaveText('2 productos');
  await openFilters(page);
  await expect(optionNames(page, 'Idioma')).toHaveText(['Español']);
  await option(page, 'Sobres', '1 sobre').click();
  await expect(panel(page)).toHaveAccessibleName('Filtros: 1');
  expect((await stored(page)).expansion).toMatchObject({ languages: ['JP'], packs: [1] });
  await option(page, 'Sobres', '1 sobre').click();
  await closeFilters(page);
  await open(page, MINE);
  await expect(panel(page)).toHaveAccessibleName('Filtros: 1');
  await expect(headings(page)).toHaveText([TIN.name]);
});

test('AC16b removes the saved options that the list does not offer too', async ({ page }) => {
  await seed(page, {
    products: [SINGLE, TIN],
    others: [ELITE, SINGLE],
    filter: { languages: ['JP'] },
  });
  await open(page, OTHER);
  await openFilters(page);
  await option(page, 'Sobres', '1 sobre').click();
  expect((await stored(page)).expansion).toMatchObject({ languages: ['JP'], packs: [1] });
  await option(page, 'Idioma', 'Español').click();
  expect((await stored(page)).expansion).toMatchObject({ languages: ['JP', 'ES'] });
  await closeFilters(page);
  await clearAll(page).click();
  await expect(count(page)).toHaveText('2 productos');
  expect((await stored(page)).expansion).toEqual(NO_FILTER);
  await open(page, MINE);
  await expect(panel(page)).toHaveAccessibleName('Filtros');
  await expect(headings(page)).toHaveText([SINGLE.name, TIN.name]);
});

for (const width of [360, 1280]) {
  test(`searches, filters, sorts, clears and reloads at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    await seed(page, { products: [SINGLE, ELITE, TIN] });
    await open(page);
    await search(page).fill('o');
    await openFilters(page);
    await option(page, 'Idioma', 'Español').click();
    await closeFilters(page);
    await sort(page).selectOption({ label: 'Nombre A-Z' });
    await expect(headings(page)).toHaveText([SINGLE.name]);
    await expect(count(page)).toHaveText('1 de 3 productos');
    await clearAll(page).click();
    await expect(headings(page)).toHaveText([ELITE.name, TIN.name, SINGLE.name]);
    await openFilters(page);
    await option(page, 'Idioma', 'Español').click();
    await page.reload();
    await expect(search(page)).toHaveValue('');
    await expect(sort(page)).toHaveValue('name');
    await expect(panel(page)).toHaveAccessibleName('Filtros: 1');
    await expect(headings(page)).toHaveText([ELITE.name, SINGLE.name]);
    await expect(count(page)).toHaveText('2 de 3 productos');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width,
    );
  });
}

test('marks a pressed filter with an icon, not only with color', async ({ page }) => {
  await seed(page, { products: [SINGLE, TIN] });
  await open(page);
  await openFilters(page);
  const japanese = option(page, 'Idioma', 'Japonés');
  const icon = japanese.locator('svg');
  await expect(icon).toHaveCount(0);
  await expect(japanese).toHaveAccessibleName('Japonés');
  await japanese.click();
  await expect(japanese).toHaveAttribute('aria-pressed', 'true');
  await expect(icon).toHaveCount(1);
  await expect(japanese).toHaveAccessibleName('Japonés');
});

test('AC16c asks for all the chosen kinds of extra', async ({ page }) => {
  const mat = product('Caja con tapete', { extras: [extra('Tapete')] });
  const coin = product('Blíster', { extras: [extra('Moneda')] });
  await seed(page, { products: [mat, coin, TIN] });
  await open(page);
  await openFilters(page);
  await expect(optionNames(page, 'Extras')).toHaveText([
    'Moneda',
    'Tapete',
    'Lata / caja / expositor',
  ]);
  await option(page, 'Extras', 'Tapete').click();
  await expect(headings(page)).toHaveText([mat.name, TIN.name]);
  await option(page, 'Extras', 'Moneda').click();
  await expect(headings(page)).toHaveText([TIN.name]);
});

test('AC17 warns when it cannot save and keeps what was chosen', async ({ page }) => {
  await seed(page, { products: [SINGLE, ELITE, TIN] });
  await open(page);
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError');
    };
  });
  const warning = page.getByText('No se ha podido guardar.', { exact: false });
  await expect(warning).toHaveCount(0);
  await openFilters(page);
  await option(page, 'Idioma', 'Español').click();
  await expect(warning).toBeVisible();
  await expect(headings(page)).toHaveText([SINGLE.name, ELITE.name]);
  await closeFilters(page);
  await sort(page).selectOption({ label: 'Nombre A-Z' });
  await expect(headings(page)).toHaveText([ELITE.name, SINGLE.name]);
  await openFilters(page);
  await expect(option(page, 'Idioma', 'Español')).toHaveAttribute('aria-pressed', 'true');
});

for (const [action, act] of [
  ['the sort', (page: Page) => sort(page).selectOption({ label: 'Nombre A-Z' })],
  ['removing the filters', (page: Page) => clearAll(page).click()],
] as const) {
  test(`AC17 warns when ${action} is the first thing that cannot be saved`, async ({ page }) => {
    await seed(page, { products: [SINGLE, TIN], filter: { languages: ['ES'] } });
    await open(page);
    await page.evaluate(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException('full', 'QuotaExceededError');
      };
    });
    const warning = page.getByText('No se ha podido guardar.', { exact: false });
    await expect(warning).toHaveCount(0);
    await act(page);
    await expect(warning).toBeVisible();
  });
}

test('AC23 removes search and filters, not the sort, to show an added product', async ({
  page,
}) => {
  await seed(page, { products: [SINGLE, TIN] });
  await open(page);
  await sort(page).selectOption({ label: 'Nombre A-Z' });
  await openFilters(page);
  await option(page, 'Idioma', 'Japonés').click();
  await closeFilters(page);
  await search(page).fill('japonesa');
  await addProduct(page, 'Alfa');
  await expect(search(page)).toHaveValue('');
  await expect(panel(page)).toHaveAccessibleName('Filtros');
  await expect(sort(page)).toHaveValue('name');
  await expect(headings(page)).toHaveText(['Alfa', TIN.name, SINGLE.name]);
  await expect(count(page)).toHaveText('3 productos');
  expect((await stored(page)).expansion).toEqual({ ...NO_FILTER, sort: 'name' });
});

test('AC23 removes the saved options that the list does not offer too', async ({ page }) => {
  await seed(page, { products: [ELITE, SINGLE], filter: { languages: ['JP'] } });
  await open(page);
  await search(page).fill('caja');
  await addProduct(page, 'Sobre nuevo');
  await expect(search(page)).toHaveValue('');
  expect((await stored(page)).expansion).toEqual(NO_FILTER);
});

test('AC23 keeps search and filters when the added product meets them', async ({ page }) => {
  await seed(page, { products: [SINGLE, TIN] });
  await open(page);
  await openFilters(page);
  await option(page, 'Idioma', 'Español').click();
  await closeFilters(page);
  await search(page).fill('sobre');
  await addProduct(page, 'Sobre nuevo');
  await expect(search(page)).toHaveValue('sobre');
  await expect(panel(page)).toHaveAccessibleName('Filtros: 1');
  await expect(headings(page)).toHaveText([SINGLE.name, 'Sobre nuevo']);
  await expect(count(page)).toHaveText('2 de 3 productos');
});

const VIEWS = [
  { path: '/favorites', button: 'Favorito', flag: 'isFavorite', list: 'favorite' },
  { path: '/wishlist', button: 'Wishlist', flag: 'isWished', list: 'wished' },
  { path: '/obtained', button: 'Obtenido', flag: 'isObtained', list: 'obtained' },
] as const;
const MINE_GROUP = 'Mi juego · Mi expansión';
const OTHER_GROUP = 'Mi juego · Otra expansión';
const title = (page: Page) => main(page).getByRole('heading', { level: 1 });
const card = (page: Page, name: string) =>
  main(page)
    .getByRole('listitem')
    .filter({ has: page.getByRole('heading', { name, exact: true }) });
const pressWithKeyboard = async (page: Page, name: string) => {
  await main(page).getByRole('button', { name, exact: true }).focus();
  await page.keyboard.press('Space');
};

test('AC10 keeps the priority order on favorites until another sort is chosen', async ({
  page,
}) => {
  const [a, b, c] = ['Alfa', 'Beta', 'Gamma'].map((name) => product(name));
  await seed(page, {
    products: [
      [a, { isFavorite: true }],
      [c, { isFavorite: true, priority: 1 }],
    ],
    others: [[b, { isFavorite: true, priority: 2 }]],
  });
  await open(page, '/favorites');
  await expect(headings(page)).toHaveText(['Gamma', 'Beta', 'Alfa']);
  await expect(count(page)).toHaveText('3 productos');
  await sort(page).selectOption({ label: 'Nombre A-Z' });
  await expect(headings(page)).toHaveText(['Alfa', 'Beta', 'Gamma']);
  await search(page).fill('a');
  await search(page).fill('gam');
  await expect(headings(page)).toHaveText(['Gamma']);
  await expect(count(page)).toHaveText('1 de 3 productos');
});

for (const { path, flag } of VIEWS.slice(1)) {
  test(`AC12 sorts inside each group and hides the empty ones on ${path}`, async ({ page }) => {
    const marked = (name: string, fields: Record<string, unknown> = {}): Entry => [
      product(name, fields),
      { [flag]: true },
    ];
    await seed(page, {
      products: [marked('Beta'), marked('Alfa')],
      others: [marked('Gamma', { language: 'JP' }), marked('Delta')],
    });
    await open(page, path);
    await expect(headings(page)).toHaveText([
      MINE_GROUP,
      'Beta',
      'Alfa',
      OTHER_GROUP,
      'Gamma',
      'Delta',
    ]);
    await sort(page).selectOption({ label: 'Nombre A-Z' });
    await expect(headings(page)).toHaveText([
      MINE_GROUP,
      'Alfa',
      'Beta',
      OTHER_GROUP,
      'Delta',
      'Gamma',
    ]);
    await openFilters(page);
    await option(page, 'Idioma', 'Japonés').click();
    await expect(headings(page)).toHaveText([OTHER_GROUP, 'Gamma']);
    await expect(count(page)).toHaveText('1 de 4 productos');
    await closeFilters(page);
    await search(page).fill('nada');
    await expect(headings(page)).toHaveCount(0);
    await expect(page.getByText(NO_RESULTS)).toBeVisible();
    await expect(main(page).getByText(/^(No tienes|Todavía no)/)).toHaveCount(0);
    await clearAll(page).click();
    await expect(count(page)).toHaveText('4 productos');
  });
}

test('AC12 filters and sorts a view with the findings of each expansion', async ({ page }) => {
  const wished = { isWished: true };
  await seed(page, {
    products: [
      [ELITE, wished],
      [SINGLE, wished],
      [TIN, wished],
    ],
    findings: [finding(ELITE, 360), finding(SINGLE, 1)],
  });
  await open(page, '/wishlist');
  await openFilters(page);
  await option(page, 'Estado', 'Disponible').click();
  await closeFilters(page);
  await sort(page).selectOption({ label: 'Mejor €/sobre primero' });
  await expect(headings(page)).toHaveText([MINE_GROUP, SINGLE.name, ELITE.name]);
});

for (const { path } of VIEWS) {
  test(`AC14 shows no controls on an empty ${path}`, async ({ page }) => {
    await seed(page, { products: [SINGLE] });
    await open(page, path);
    await expect(main(page).getByText(/^(No tienes|Todavía no)/)).toBeVisible();
    await expect(search(page)).toHaveCount(0);
    await expect(sort(page)).toHaveCount(0);
    await expect(panel(page)).toHaveCount(0);
    await expect(count(page)).toHaveCount(0);
  });
}

for (const { path, button } of [{ path: MINE, button: 'Favorito' }, ...VIEWS]) {
  test(`AC15 moves the focus to the count when ${button} is removed on ${path}`, async ({
    page,
  }) => {
    const marks = { isFavorite: true, isWished: true, isObtained: true };
    await seed(page, {
      products: [
        [ELITE, marks],
        [SINGLE, marks],
      ],
    });
    await open(page, path);
    await openFilters(page);
    await option(page, 'Estado', 'Favoritos').click();
    await option(page, 'Estado', 'Wishlist').click();
    await option(page, 'Estado', 'Obtenidos').click();
    await expect(count(page)).toHaveText('2 de 2 productos');
    await closeFilters(page);
    await pressWithKeyboard(page, `${button} ${ELITE.name}`);
    await expect(card(page, ELITE.name)).toHaveCount(0);
    await expect(count(page)).toHaveText(path === MINE ? '1 de 2 productos' : '1 de 1 producto');
    await expect(count(page)).toBeFocused();
  });
}

test('AC15 moves the focus to the count when renaming takes the card out', async ({ page }) => {
  await seed(page, { products: [ELITE, SINGLE] });
  await open(page);
  await search(page).fill('élite');
  await flipCard(page, ELITE.name);
  await main(page)
    .getByRole('button', { name: `Editar producto ${ELITE.name}`, exact: true })
    .click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('textbox', { name: 'Nombre', exact: true }).fill('Otra cosa');
  await dialog.getByRole('button', { name: 'Guardar' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(count(page)).toHaveText('0 de 2 productos');
  await expect(count(page)).toBeFocused();
});

const closeModal = async (page: Page) => {
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
};

test('AC15 moves the focus to the count when availability takes the card out', async ({ page }) => {
  await seed(page, {
    products: [ELITE, SINGLE],
    findings: [finding(ELITE, 100), finding(SINGLE, 8)],
    filter: { statuses: ['available'] },
  });
  await open(page);
  await openFindings(page, ELITE.name, 1);
  await card(page, ELITE.name)
    .getByRole('button', { name: /^Marcar no disponible/ })
    .focus();
  await page.keyboard.press('Space');
  await expect(
    card(page, ELITE.name).getByRole('button', { name: /^Marcar disponible/ }),
  ).toBeVisible();
  await closeModal(page);
  await expect(card(page, ELITE.name)).toHaveCount(0);
  await expect(count(page)).toBeFocused();
});

test('AC15 moves the focus to the count after confirming in a card that leaves', async ({
  page,
}) => {
  await seed(page, {
    products: [ELITE, SINGLE],
    findings: [finding(ELITE, 100), finding(SINGLE, 8)],
    filter: { statuses: ['findings'] },
  });
  await open(page);
  await openFindings(page, ELITE.name, 1);
  await card(page, ELITE.name)
    .getByRole('button', { name: /^Borrar hallazgo/ })
    .click();
  await page.getByRole('dialog').getByRole('button', { name: 'Borrar', exact: true }).click();
  await expect(cardDialog(page, ELITE.name)).toContainText(
    'Este producto todavía no tiene hallazgos.',
  );
  await expect(page.getByRole('dialog')).toHaveCount(1);
  await closeModal(page);
  await expect(card(page, ELITE.name)).toHaveCount(0);
  await expect(count(page)).toBeFocused();
});

test('AC15 moves the focus to the title when the expansion is left empty', async ({ page }) => {
  await seed(page, { products: [ELITE] });
  await open(page);
  await flipCard(page, ELITE.name);
  await main(page)
    .getByRole('button', { name: `Borrar producto ${ELITE.name}`, exact: true })
    .click();
  await page.getByRole('dialog').getByRole('button', { name: 'Borrar', exact: true }).click();
  await expect(count(page)).toHaveCount(0);
  await expect(title(page)).toBeFocused();
});

test('AC15 does not move the focus when the card that leaves had already lost it', async ({
  page,
}) => {
  await seed(page, {
    products: [
      [ELITE, { isFavorite: true }],
      [SINGLE, { isFavorite: true }],
    ],
  });
  await open(page, '/favorites');
  const mark = main(page).getByRole('button', { name: `Favorito ${ELITE.name}`, exact: true });
  await mark.focus();
  await mark.blur();
  const other = await page.context().newPage();
  await other.goto('/favorites');
  await main(other)
    .getByRole('button', { name: `Favorito ${ELITE.name}`, exact: true })
    .click();
  await expect(card(page, ELITE.name)).toHaveCount(0);
  await expect(count(page)).toHaveText('1 producto');
  await expect(page.locator('body')).toBeFocused();
});

test('AC15 leaves the focus on the search when typing hides the last used card', async ({
  page,
}) => {
  await seed(page, { products: [ELITE, SINGLE] });
  await open(page);
  await flipCard(page, ELITE.name);
  await search(page).fill('sobre');
  await expect(card(page, ELITE.name)).toHaveCount(0);
  await expect(search(page)).toBeFocused();
});

const BOOSTER = product('Sobre intermedio');
const sortedByPrice = { sort: 'bestPerPack' };
const showFindings = (page: Page, name: string, total: number) => openFindings(page, name, total);

test('AC15b keeps the focus on the button that moves its card', async ({ page }) => {
  await seed(page, {
    products: [ELITE, SINGLE, BOOSTER],
    findings: [finding(ELITE, 36), finding(ELITE, 360), finding(SINGLE, 8), finding(BOOSTER, 9)],
    filter: sortedByPrice,
  });
  await open(page);
  await showFindings(page, ELITE.name, 2);
  await pressWithKeyboard(page, 'Marcar no disponible Tienda 36');
  await expect(available(page)).toBeFocused();
  await closeModal(page);
  await expect(headings(page)).toHaveText([SINGLE.name, BOOSTER.name, ELITE.name]);
  await expect(findingsButton(page, ELITE.name, 2)).toBeFocused();
});

test('AC15b keeps the focus on the extras button that moves its card', async ({ page }) => {
  const gift = product('Caja con regalo', {
    extras: [{ description: 'Regalo', values: [{ euros: 15 }] }],
  });
  await seed(page, {
    products: [gift, SINGLE, BOOSTER],
    findings: [finding(gift, 20), finding(SINGLE, 8), finding(BOOSTER, 9)],
    filter: sortedByPrice,
  });
  await open(page);
  await expect(headings(page)).toHaveText([gift.name, SINGLE.name, BOOSTER.name]);
  const box = card(page, gift.name).getByRole('button', {
    name: `Descontar los extras del precio ${gift.name}`,
  });
  await box.focus();
  await page.keyboard.press('Space');
  await expect(headings(page)).toHaveText([SINGLE.name, BOOSTER.name, gift.name]);
  await expect(box).toBeFocused();
});

test('AC15b lists every finding with no Show all and keeps the focus on the button of a moved card', async ({
  page,
}) => {
  const others = Array.from({ length: 10 }, (_, index) => finding(ELITE, 360 + index));
  await seed(page, {
    products: [ELITE, SINGLE, BOOSTER],
    findings: [finding(ELITE, 36), ...others, finding(SINGLE, 8), finding(BOOSTER, 9)],
    filter: sortedByPrice,
  });
  await open(page);
  await showFindings(page, ELITE.name, 11);
  await expect(page.getByRole('button', { name: /^(Ver todos|Show all)/ })).toHaveCount(0);
  await expect(
    page.getByRole('dialog').getByRole('button', { name: /^Marcar no disponible / }),
  ).toHaveCount(11);
  await pressWithKeyboard(page, 'Marcar no disponible Tienda 36');
  await expect(available(page)).toBeFocused();
  await closeModal(page);
  await expect(headings(page)).toHaveText([SINGLE.name, BOOSTER.name, ELITE.name]);
  await expect(findingsButton(page, ELITE.name, 11)).toBeFocused();
});

test('AC15b returns the focus to the button that opened the form of a moved card', async ({
  page,
}) => {
  await seed(page, {
    products: [ELITE, SINGLE, BOOSTER],
    findings: [{ ...finding(ELITE, 36), language: 'ES' }, finding(SINGLE, 8), finding(BOOSTER, 9)],
    filter: sortedByPrice,
  });
  await open(page);
  await showFindings(page, ELITE.name, 1);
  const edit = main(page).getByRole('button', { name: 'Editar Tienda 36', exact: true });
  await edit.click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Precio').fill('360');
  await dialog.getByRole('button', { name: 'Guardar' }).click();
  await expect(edit).toBeFocused();
  await closeModal(page);
  await expect(headings(page)).toHaveText([SINGLE.name, BOOSTER.name, ELITE.name]);
  await expect(findingsButton(page, ELITE.name, 1)).toBeFocused();
});

const elevenFindings = () => [
  finding(ELITE, 36),
  ...Array.from({ length: 10 }, (_, index) => finding(ELITE, 360 + index)),
];

test('AC15b lists every finding and returns the focus to the button that opened the form when saving moves the card', async ({
  page,
}) => {
  await seed(page, {
    products: [ELITE, SINGLE, BOOSTER],
    findings: [
      ...elevenFindings().map((found) => ({ ...found, language: 'ES' })),
      finding(SINGLE, 8),
      finding(BOOSTER, 9),
    ],
    filter: sortedByPrice,
  });
  await open(page);
  await showFindings(page, ELITE.name, 11);
  await expect(page.getByRole('button', { name: /^(Ver todos|Show all)/ })).toHaveCount(0);
  await expect(
    page.getByRole('dialog').getByRole('button', { name: /^Editar Tienda / }),
  ).toHaveCount(11);
  await pressWithKeyboard(page, 'Editar Tienda 36');
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Precio').fill('999');
  await dialog.getByRole('button', { name: 'Guardar' }).press('Enter');
  await expect(
    main(page).getByRole('button', { name: 'Editar Tienda 36', exact: true }),
  ).toBeFocused();
  await closeModal(page);
  await expect(headings(page)).toHaveText([SINGLE.name, BOOSTER.name, ELITE.name]);
  await expect(findingsButton(page, ELITE.name, 11)).toBeFocused();
});

test('AC15b returns the focus to the card when confirming removes the button and moves it', async ({
  page,
}) => {
  const box = product('Caja sin precio', { packs: 36 });
  await seed(page, {
    products: [box, SINGLE, BOOSTER],
    findings: [finding(box, 36), finding(SINGLE, 8), finding(BOOSTER, 9)],
    filter: sortedByPrice,
  });
  await open(page);
  await showFindings(page, box.name, 1);
  await card(page, box.name)
    .getByRole('button', { name: /^Borrar hallazgo/ })
    .press('Enter');
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Borrar', exact: true })
    .press('Enter');
  await expect(cardDialog(page, box.name)).toContainText(
    'Este producto todavía no tiene hallazgos.',
  );
  await expect(page.getByRole('dialog')).toHaveCount(1);
  await closeModal(page);
  await expect(headings(page)).toHaveText([SINGLE.name, BOOSTER.name, box.name]);
  await expect(findingsButton(page, box.name, 0)).toBeFocused();
});

test('AC15b holds a change made elsewhere until the findings modal closes', async ({ page }) => {
  await seed(page, {
    products: [ELITE, SINGLE],
    findings: elevenFindings(),
    filter: { sort: 'name' },
  });
  await open(page);
  await showFindings(page, ELITE.name, 11);
  await pressWithKeyboard(page, 'Marcar no disponible Tienda 36');
  await expect(available(page)).toBeFocused();
  const other = await page.context().newPage();
  await open(other);
  await addProduct(other, 'Alfa');
  await expect(headings(page)).toHaveText([ELITE.name, SINGLE.name]);
  await expect(available(page)).toBeFocused();
  await closeModal(page);
  await expect(headings(page)).toHaveText(['Alfa', ELITE.name, SINGLE.name]);
  await expect(findingsButton(page, ELITE.name, 11)).toBeFocused();
});

const scrollOf = (page: Page) => page.evaluate(() => scrollY);
const nextFrames = (page: Page) =>
  page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );

async function openMovingCard(page: Page) {
  await page.setViewportSize({ width: 1280, height: 300 });
  await seed(page, {
    products: [ELITE, SINGLE, BOOSTER],
    findings: [
      { ...finding(ELITE, 36), language: 'ES' },
      finding(ELITE, 360),
      finding(SINGLE, 8),
      finding(BOOSTER, 9),
    ],
    filter: sortedByPrice,
  });
  await open(page);
  await showFindings(page, ELITE.name, 2);
}

async function expectStillScreen(page: Page, act: () => Promise<void>, focused: Locator) {
  const before = await scrollOf(page);
  await act();
  await expect(headings(page)).toHaveText([SINGLE.name, BOOSTER.name, ELITE.name]);
  await expect(focused).toBeFocused();
  await nextFrames(page);
  expect(await scrollOf(page)).toBe(before);
}

const unavailable = (page: Page) =>
  main(page).getByRole('button', { name: 'Marcar no disponible Tienda 36', exact: true });
const available = (page: Page) =>
  main(page).getByRole('button', { name: 'Marcar disponible Tienda 36', exact: true });
const closeButton = (page: Page) =>
  page.getByRole('dialog').getByRole('button', { name: 'Cerrar' });

test('AC15b does not scroll after a card moved with the mouse', async ({ page }) => {
  await openMovingCard(page);
  await unavailable(page).scrollIntoViewIfNeeded();
  await unavailable(page).click();
  await expectStillScreen(
    page,
    () => closeButton(page).click(),
    findingsButton(page, ELITE.name, 2),
  );
});

test('AC15b scrolls to a card moved with the keyboard', async ({ page }) => {
  await openMovingCard(page);
  await pressWithKeyboard(page, 'Marcar no disponible Tienda 36');
  await closeModal(page);
  await expect(headings(page)).toHaveText([SINGLE.name, BOOSTER.name, ELITE.name]);
  await expect(findingsButton(page, ELITE.name, 2)).toBeFocused();
  await expect(findingsButton(page, ELITE.name, 2)).toBeInViewport();
});

test('AC15b does not scroll after a form saved with the mouse moves a card', async ({ page }) => {
  await openMovingCard(page);
  const edit = main(page).getByRole('button', { name: 'Editar Tienda 36', exact: true });
  await edit.click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Precio').fill('999');
  await dialog.getByRole('button', { name: 'Guardar' }).click();
  await expect(edit).toBeFocused();
  await expectStillScreen(
    page,
    () => closeButton(page).click(),
    findingsButton(page, ELITE.name, 2),
  );
});

test('AC15b does not scroll after a priority left with the mouse moves a card', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 300 });
  await seed(page, {
    products: [ELITE, SINGLE, BOOSTER].map((own, index): Entry => [
      own,
      { isFavorite: true, priority: index + 1 },
    ]),
  });
  await open(page, '/favorites');
  await flipCard(page, ELITE.name);
  await card(page, ELITE.name)
    .getByRole('textbox', { name: /^Prioridad/ })
    .fill('9');
  const other = card(page, BOOSTER.name).getByRole('textbox', { name: /^Precio en tienda/ });
  await other.scrollIntoViewIfNeeded();
  await expectStillScreen(page, () => other.click(), other);
});

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true });

  test('AC15b does not scroll after a card moved with a tap', async ({ page }) => {
    await openMovingCard(page);
    await unavailable(page).scrollIntoViewIfNeeded();
    await unavailable(page).tap();
    await expectStillScreen(
      page,
      () => closeButton(page).tap(),
      findingsButton(page, ELITE.name, 2),
    );
  });
});

test('AC16 remembers sort and filters of each view apart', async ({ page }) => {
  const marks = { isFavorite: true, isWished: true, isObtained: true };
  await seed(page, {
    products: [
      [SINGLE, marks],
      [ELITE, marks],
    ],
  });
  await open(page, '/favorites');
  await sort(page).selectOption({ label: 'Nombre A-Z' });
  await openFilters(page);
  await option(page, 'Sobres', '1 sobre').click();
  await closeFilters(page);
  await search(page).fill('sobre');
  await page.reload();
  await expect(sort(page)).toHaveValue('name');
  await expect(panel(page)).toHaveAccessibleName('Filtros: 1');
  await expect(search(page)).toHaveValue('');
  await expect(headings(page)).toHaveText([SINGLE.name]);
  for (const path of ['/wishlist', '/obtained', MINE]) {
    await open(page, path);
    await expect(sort(page)).toHaveValue('list');
    await expect(panel(page)).toHaveAccessibleName('Filtros');
  }
  expect(await stored(page)).toEqual({
    expansion: NO_FILTER,
    favorite: { ...NO_FILTER, sort: 'name', packs: [1] },
    wished: NO_FILTER,
    obtained: NO_FILTER,
  });
});

const readData = (file: string) => JSON.parse(readFileSync(`public/data/${file}`, 'utf8'));
const EVERYTHING_MARKED: [string, unknown][] = readData('games.json')
  .flatMap(({ expansions }: { expansions: string[] }) => expansions)
  .map(readData)
  .map(({ id, csv }: { id: string; csv: string }) => [
    `boostermath.v2.expansion.${id}`,
    {
      seedRevision: 1,
      seedKeys: [],
      findings: [],
      rates: {},
      products: Object.fromEntries(
        csv
          .split('\n')
          .filter((line) => line.trim() && !line.startsWith('#'))
          .map((line) => [
            `${id}/${line.split(';')[8].trim()}`,
            { isFavorite: true, isWished: true, isObtained: true },
          ]),
      ),
    },
  ]);

test('AC18 changes language without reloading and keeps search and filters', async ({ page }) => {
  await seed(page, { products: [ELITE, SINGLE, TIN] });
  await open(page);
  await sort(page).selectOption({ label: 'Nombre A-Z' });
  await openFilters(page);
  await option(page, 'Idioma', 'Japonés').click();
  await closeFilters(page);
  await search(page).fill('nada');
  await expect(page.getByText(NO_RESULTS)).toBeVisible();
  await page.evaluate(() => document.body.setAttribute('data-same-page', ''));
  await chooseLanguage(page, 'en');
  await expect(page.locator('body[data-same-page]')).toBeAttached();
  const englishSearch = main(page).getByRole('searchbox', { name: 'Search product' });
  const englishSort = main(page).getByRole('combobox', { name: 'Sort' });
  const englishCount = main(page)
    .getByRole('status')
    .filter({ hasText: /product/ });
  await expect(englishSearch).toHaveValue('nada');
  await expect(englishSort).toHaveValue('name');
  await expect(englishSort.getByRole('option')).toHaveText([
    'List order',
    'Best €/booster first',
    'Worst €/booster first',
    '€/booster at RRP',
    'Lowest RRP first',
    'Highest RRP first',
    'Fewest boosters first',
    'Most boosters first',
    'Name A-Z',
    'Release: oldest first',
    'Release: newest first',
    'Favorite priority',
  ]);
  await expect(main(page).getByRole('button', { name: 'Filters: 1' })).toBeVisible();
  await openFilters(page);
  await expect(optionNames(page, 'Status')).toHaveText([
    'Favorites',
    'Wishlist',
    'Obtained',
    'With findings',
    'Available',
    'Within ideal',
  ]);
  await expect(optionNames(page, 'Language')).toHaveText(['Spanish', 'Japanese']);
  await expect(option(page, 'Language', 'Japanese')).toHaveAttribute('aria-pressed', 'true');
  await expect(optionNames(page, 'Boosters')).toHaveText([
    'No boosters',
    '1 booster',
    '36 boosters',
  ]);
  await expect(optionNames(page, 'Extras')).toHaveText(['Coin', 'Playmat', 'Tin / box / display']);
  await expect(englishCount).toHaveText('0 of 3 products');
  await expect(page.getByText('No product matches the search or the filters')).toBeVisible();
  await closeFilters(page);
  await expect(main(page).getByRole('button', { name: 'Clear search' })).toBeVisible();
  await main(page).getByRole('button', { name: 'Remove filters' }).click();
  await expect(englishCount).toHaveText('3 products');
  await expect(headings(page)).toHaveText([ELITE.name, TIN.name, SINGLE.name]);
});

test('AC18 sorts by name again with the alphabet of the new language', async ({ page }) => {
  await seed(page, { products: [product('Nz'), product('Ñu')], filter: { sort: 'name' } });
  await open(page);
  await expect(headings(page)).toHaveText(['Nz', 'Ñu']);
  await chooseLanguage(page, 'en');
  await expect(headings(page)).toHaveText(['Ñu', 'Nz']);
});

test('AC19 keeps the URL and the canonical when searching, filtering and sorting', async ({
  page,
}) => {
  await open(page, POKEMON_30);
  const canonical = page.locator('link[rel="canonical"]');
  const address = page.url();
  const published = await canonical.getAttribute('href');
  await search(page).fill('sobres');
  await openFilters(page);
  await option(page, 'Estado', 'Dentro del ideal').click();
  await closeFilters(page);
  await sort(page).selectOption({ label: 'Nombre A-Z' });
  await expect(count(page)).toHaveText(/ de /);
  await expect(canonical).toHaveAttribute('href', published ?? '');
  expect(page.url()).toBe(address);
});

const timeToPaint = async (page: Page, act: () => Promise<void>) => {
  await page.evaluate(() => {
    const state = window as unknown as { painted: Promise<number> };
    state.painted = new Promise((resolve) => {
      let start = Number.NaN;
      const remember = (event: Event) => {
        start = Number.isNaN(start) ? event.timeStamp : start;
      };
      addEventListener('pointerdown', remember, { capture: true, once: true });
      addEventListener('keydown', remember, { capture: true, once: true });
      new MutationObserver((_, observer) => {
        observer.disconnect();
        requestAnimationFrame(() => setTimeout(() => resolve(performance.now() - start)));
      }).observe(document.getElementById('product-count') as HTMLElement, {
        characterData: true,
        childList: true,
        subtree: true,
      });
    });
  });
  await act();
  return page.evaluate(() => (window as unknown as { painted: Promise<number> }).painted);
};

for (const { path } of VIEWS) {
  test(`INP filters and searches in under 200 ms with everything marked on ${path}`, async ({
    page,
  }) => {
    await page.addInitScript((entries) => {
      for (const [key, data] of entries) {
        localStorage.setItem(key, JSON.stringify({ v: 1, data }));
      }
    }, EVERYTHING_MARKED);
    await open(page, path);
    const total = EVERYTHING_MARKED.reduce(
      (sum, [, data]) => sum + Object.keys((data as { products: object }).products).length,
      0,
    );
    await expect(count(page)).toHaveText(`${total} productos`);
    await openFilters(page);
    const filtering = await timeToPaint(page, () => option(page, 'Idioma', 'Japonés').click());
    await expect(count(page)).toHaveText(new RegExp(` de ${total} productos`));
    await option(page, 'Idioma', 'Japonés').click();
    await expect(count(page)).toHaveText(`${total} productos`);
    await closeFilters(page);
    await search(page).focus();
    const typing = await timeToPaint(page, () => page.keyboard.press('k'));
    await expect(count(page)).toHaveText(new RegExp(` de ${total} productos`));
    test.info().annotations.push({
      type: 'paint',
      description: `${total} products, filter ${filtering} ms, letter ${typing} ms`,
    });
    expect(filtering).toBeLessThan(200);
    expect(typing).toBeLessThan(200);
  });
}

const stayingModal = async (page: Page, name: string) => {
  const modal = cardDialog(page, name);
  await expect(modal).toBeVisible();
  expect(await modal.evaluate((element) => element.matches(':modal'))).toBe(true);
  return modal;
};

for (const [edited, price, after] of [
  [ELITE, '900', [SINGLE.name, ELITE.name]],
  [SINGLE, '1', [SINGLE.name, ELITE.name]],
] as const) {
  test(`AC13 keeps the findings modal modal while saving ${edited.name} reorders the list`, async ({
    page,
  }) => {
    await seed(page, {
      products: [ELITE, SINGLE],
      findings: [finding(ELITE, 180), finding(SINGLE, 9)],
      filter: { sort: 'bestPerPack' },
    });
    await open(page);
    await expect(headings(page)).toHaveText([ELITE.name, SINGLE.name]);
    await openFindings(page, edited.name, 1);
    const modal = cardDialog(page, edited.name);
    await modal.getByRole('button', { name: /^Editar Tienda/ }).click();
    await modal.getByRole('textbox', { name: 'Precio (€)' }).fill(price);
    await modal.getByRole('combobox', { name: 'Idioma' }).selectOption('ES');
    await modal.getByRole('button', { name: 'Guardar' }).click();
    await expect(modal.getByRole('button', { name: /^Editar Tienda/ })).toBeVisible();
    await stayingModal(page, edited.name);
    await expect(headings(page)).toHaveText([ELITE.name, SINGLE.name]);
    await page.keyboard.press('Escape');
    await expect(modal).toHaveCount(0);
    await expect(headings(page)).toHaveText([...after]);
  });
}

test('AC13 keeps card and modal when the last finding is deleted, and filters on close', async ({
  page,
}) => {
  await seed(page, {
    products: [ELITE, SINGLE],
    findings: [finding(ELITE, 180), finding(SINGLE, 9)],
    filter: { statuses: ['findings'] },
  });
  await open(page);
  await openFindings(page, ELITE.name, 1);
  const modal = cardDialog(page, ELITE.name);
  await modal.getByRole('button', { name: 'Borrar hallazgo Tienda 180' }).click();
  await page.getByRole('button', { name: 'Borrar', exact: true }).click();
  await expect(modal).toContainText('Este producto todavía no tiene hallazgos.');
  await stayingModal(page, ELITE.name);
  await expect(headings(page)).toHaveText([ELITE.name, SINGLE.name]);
  await expect(count(page)).toHaveText('2 de 2 productos');
  await page.keyboard.press('Escape');
  await expect(modal).toHaveCount(0);
  await expect(headings(page)).toHaveText([SINGLE.name]);
  await expect(count(page)).toHaveText('1 de 2 productos');
  await expect(count(page)).toBeFocused();
});

test('AC13 keeps card and modal on a marks page until the modal is closed', async ({ page }) => {
  await seed(page, {
    products: [[ELITE, { isFavorite: true }]],
    findings: [finding(ELITE, 180)],
    favorite: { statuses: ['available'] },
  });
  await open(page, '/favorites/');
  await openFindings(page, ELITE.name, 1);
  const modal = cardDialog(page, ELITE.name);
  await modal.getByRole('button', { name: 'Marcar no disponible Tienda 180' }).click();
  await expect(modal).toContainText('No disponible');
  await stayingModal(page, ELITE.name);
  await expect(headings(page).filter({ hasText: ELITE.name })).toHaveCount(1);
  await modal.getByRole('button', { name: 'Cerrar' }).click();
  await expect(modal).toHaveCount(0);
  await expect(headings(page).filter({ hasText: ELITE.name })).toHaveCount(0);
});
