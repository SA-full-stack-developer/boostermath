import { Page, expect, test as base } from '@playwright/test';

const PIXEL = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
const MINE = '/juegos/mio/mia/';
const OTHER = '/juegos/mio/otra/';
const POKEMON_30 = '/juegos/pokemon/30-aniversario/';
const FILTERS_KEY = 'boostermath.v2.list-filters';
const NO_RESULTS = 'Ningún producto coincide con la búsqueda o los filtros';
const NO_FILTER = { sort: 'list', statuses: [], languages: [], packs: [], extras: [] };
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
        const isOwnPage = /\/juegos\/[^.]*\/?$/.test(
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
  }: { products?: Entry[]; findings?: unknown[]; others?: Entry[]; filter?: object },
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
      ...(filter
        ? [
            [
              FILTERS_KEY,
              {
                expansion: { ...NO_FILTER, ...filter },
                favorite: NO_FILTER,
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
const headings = (page: Page) => main(page).locator('h2, h3');
const count = (page: Page) =>
  main(page)
    .getByRole('status')
    .filter({ hasText: /producto/ });
const search = (page: Page) => main(page).getByRole('searchbox', { name: 'Buscar producto' });
const sort = (page: Page) => main(page).getByRole('combobox', { name: 'Ordenar' });
const panel = (page: Page) => main(page).getByRole('button', { name: /^Filtros/ });
const group = (page: Page, name: string) => main(page).getByRole('group', { name, exact: true });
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
  await expect(panel(page)).toHaveAttribute('aria-expanded', 'false');
  await panel(page).click();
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
  await panel(page).click();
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
  await panel(page).click();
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
  await panel(page).click();
  await option(page, 'Estado', 'Con hallazgos').click();
  await expect(headings(page)).toHaveText([SINGLE.name, TIN.name]);
  await option(page, 'Estado', 'Disponible').click();
  await expect(headings(page)).toHaveText([TIN.name]);
});

test('AC7 keeps what is within the ideal and follows the limits', async ({ page }) => {
  await seed(page, { products: [ELITE, SINGLE] });
  await open(page);
  await panel(page).click();
  await option(page, 'Estado', 'Dentro del ideal').click();
  await expect(headings(page)).toHaveText([ELITE.name]);
  const ideal = main(page).getByRole('textbox', { name: 'Ideal' });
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
  await panel(page).click();
  await option(page, 'Idioma', 'Español').click();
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
  await expect(panel(page)).toHaveText('Filtros');
  await sort(page).selectOption({ label: 'Nombre A-Z' });
  await panel(page).click();
  await option(page, 'Idioma', 'Español').click();
  await option(page, 'Sobres', '1 sobre').click();
  await expect(panel(page)).toHaveText('Filtros (2)');
  await search(page).fill('sobre');
  await clearAll(page).click();
  await expect(search(page)).toBeFocused();
  await expect(search(page)).toHaveValue('');
  await expect(panel(page)).toHaveText('Filtros');
  await expect(main(page).getByRole('button', { pressed: true })).toHaveCount(0);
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
  await panel(page).click();
  await option(page, 'Idioma', 'Español').click();
  await search(page).fill('caja');
  await expect(headings(page)).toHaveText([ELITE.name]);
  await page.reload();
  await expect(search(page)).toHaveValue('');
  await expect(sort(page)).toHaveValue('name');
  await expect(panel(page)).toHaveText('Filtros (1)');
  await expect(headings(page)).toHaveText([ELITE.name, SINGLE.name]);
  await open(page, OTHER);
  await expect(sort(page)).toHaveValue('name');
  await expect(panel(page)).toHaveText('Filtros (1)');
  await expect(headings(page)).toHaveText([ELITE.name, SINGLE.name]);
  expect(await stored(page)).toEqual({
    expansion: { ...NO_FILTER, sort: 'name', languages: ['ES'] },
    favorite: NO_FILTER,
    wished: NO_FILTER,
    obtained: NO_FILTER,
  });
});

test('AC16 empties the search when going straight to another expansion', async ({ page }) => {
  await seed(page, { products: [SINGLE, ELITE], others: [SINGLE, ELITE] });
  await open(page, '/juegos/mio/');
  await main(page).getByRole('link', { name: 'Mi expansión' }).click();
  await expect(search(page)).toBeVisible();
  await main(page).getByRole('link', { name: 'Todas las expansiones de Mi juego' }).click();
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
  const names = await headings(page).allInnerTexts();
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
  await expect(panel(page)).toHaveText('Filtros');
  await expect(count(page)).toHaveText('2 productos');
  await panel(page).click();
  await expect(optionNames(page, 'Idioma')).toHaveText(['Español']);
  await option(page, 'Sobres', '1 sobre').click();
  await expect(panel(page)).toHaveText('Filtros (1)');
  expect((await stored(page)).expansion).toMatchObject({ languages: ['JP'], packs: [1] });
  await option(page, 'Sobres', '1 sobre').click();
  await open(page, MINE);
  await expect(panel(page)).toHaveText('Filtros (1)');
  await expect(headings(page)).toHaveText([TIN.name]);
});

test('AC16c asks for all the chosen kinds of extra', async ({ page }) => {
  const mat = product('Caja con tapete', { extras: [extra('Tapete')] });
  const coin = product('Blíster', { extras: [extra('Moneda')] });
  await seed(page, { products: [mat, coin, TIN] });
  await open(page);
  await panel(page).click();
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
  await panel(page).click();
  await option(page, 'Idioma', 'Español').click();
  await expect(warning).toBeVisible();
  await expect(headings(page)).toHaveText([SINGLE.name, ELITE.name]);
  await sort(page).selectOption({ label: 'Nombre A-Z' });
  await expect(headings(page)).toHaveText([ELITE.name, SINGLE.name]);
  await expect(option(page, 'Idioma', 'Español')).toHaveAttribute('aria-pressed', 'true');
});

test('AC23 removes search and filters, not the sort, to show an added product', async ({
  page,
}) => {
  await seed(page, { products: [SINGLE, TIN] });
  await open(page);
  await sort(page).selectOption({ label: 'Nombre A-Z' });
  await panel(page).click();
  await option(page, 'Idioma', 'Japonés').click();
  await search(page).fill('japonesa');
  await addProduct(page, 'Alfa');
  await expect(search(page)).toHaveValue('');
  await expect(panel(page)).toHaveText('Filtros');
  await expect(sort(page)).toHaveValue('name');
  await expect(headings(page)).toHaveText(['Alfa', TIN.name, SINGLE.name]);
  await expect(count(page)).toHaveText('3 productos');
  expect((await stored(page)).expansion).toEqual({ ...NO_FILTER, sort: 'name' });
});

test('AC23 keeps search and filters when the added product meets them', async ({ page }) => {
  await seed(page, { products: [SINGLE, TIN] });
  await open(page);
  await panel(page).click();
  await option(page, 'Idioma', 'Español').click();
  await search(page).fill('sobre');
  await addProduct(page, 'Sobre nuevo');
  await expect(search(page)).toHaveValue('sobre');
  await expect(panel(page)).toHaveText('Filtros (1)');
  await expect(headings(page)).toHaveText([SINGLE.name, 'Sobre nuevo']);
  await expect(count(page)).toHaveText('2 de 3 productos');
});
