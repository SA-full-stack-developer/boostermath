import { Page, expect, test as base } from '@playwright/test';
import { flipCard } from './support/card';

const PIXEL = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
const POKEMON_30 = '/juegos/pokemon/30-aniversario/';
const ETB = 'ETB 9 sobres';
const ETB_ID = '30-aniversario/etb-9-sobres';
const LIBRARY_KEY = 'boostermath.v2.library';
const expansionKey = (id: string) => `boostermath.v2.expansion.${id}`;
const DATA = { seedRevision: 1, seedKeys: [], findings: [], products: {}, rates: {} };
const LIBRARY = {
  games: [{ id: 'mio', name: 'Mi juego', icon: '🔥', image: '' }],
  gameEdits: {},
  hiddenGames: [],
  expansions: [
    {
      id: 'vacia',
      gameId: 'mio',
      name: 'Vacía',
      query: 'Vacía',
      series: '',
      logo: '',
      releases: [],
      ideal: 6,
      max: 7.5,
      rates: {},
    },
  ],
  expansionEdits: {},
  game: '',
  expansion: '',
  lastExpansions: {},
  recentExpansions: [],
};
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAE0lEQVR4nGP4z8DwnwGM/zMwAAAf7gP9NRsAMwAAAABJRU5ErkJggg==',
  'base64',
);
const OWN_ID = '30-aniversario/own-caja-propia';
const OWN = {
  name: 'Caja propia',
  packs: 10,
  pvp: null,
  extras: [],
  origin: '',
  language: 'ES',
  date: '',
  image: '',
};
const FINDING = {
  productId: ETB_ID,
  shop: 'Tienda',
  price: 50,
  url: 'https://shop.test/etb',
  isAvailable: true,
  language: 'ES',
  notes: '',
  history: [],
};

const test = base.extend<{ errors: string[] }>({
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

const open = async (page: Page, path: string) => {
  await page.goto(path);
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  await page.waitForLoadState('networkidle');
};
const seed = (page: Page, data: Record<string, unknown>) =>
  page.addInitScript((entries) => {
    if (localStorage.length) return;
    for (const [key, value] of Object.entries(entries)) {
      localStorage.setItem(key, JSON.stringify({ v: 1, data: value }));
    }
  }, data);
const stored = async (page: Page, key: string) =>
  JSON.parse((await page.evaluate((name) => localStorage.getItem(name), key)) ?? '{}').data;
const dialog = (page: Page) => page.getByRole('dialog');
const item = (page: Page, name: string) =>
  page
    .getByRole('listitem')
    .filter({ has: page.getByRole('heading', { level: 2, name, exact: true }) });
const price = (page: Page, name: string) =>
  item(page, name).getByRole('textbox', { name: `Precio en tienda (€) ${name}`, exact: true });
const field = (page: Page, name: string) =>
  dialog(page).getByRole('textbox', { name, exact: true });
const details = (page: Page, name: string) => flipCard(page, name);

test('AC1 AC1b creates a product in an empty expansion and keeps it', async ({ page }) => {
  await seed(page, { [LIBRARY_KEY]: LIBRARY });
  await open(page, '/juegos/mio/vacia/');
  await expect(page.getByText('Esta expansión todavía no tiene productos.')).toBeVisible();
  await page.getByRole('button', { name: 'Añadir producto' }).click();
  await field(page, 'Nombre').fill('Caja de sobres');
  await field(page, 'Sobres').fill('36');
  await field(page, 'PVP (opcional)').fill('150');
  await dialog(page).getByRole('button', { name: 'Añadir extra' }).click();
  await field(page, 'Descripción del extra 1').fill('Carta promo');
  await field(page, 'Euros del valor 1 del extra 1').fill('2');
  await dialog(page).getByRole('button', { name: 'Guardar' }).click();
  await dialog(page).getByRole('button', { name: 'Cancelar' }).click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(page.getByText('1 producto', { exact: true })).toBeVisible();
  await price(page, 'Caja de sobres').fill('110');
  await expect(item(page, 'Caja de sobres').getByRole('status')).toContainText('3,00 €/sobre');
  await page.reload();
  await expect(item(page, 'Caja de sobres')).toBeVisible();
  const data = await stored(page, expansionKey('vacia'));
  expect(data.products['vacia/own-caja-de-sobres'].own).toMatchObject({
    name: 'Caja de sobres',
    packs: 36,
    pvp: { amount: 150, currency: 'EUR' },
    extras: [{ description: 'Carta promo', values: [{ euros: 2 }] }],
  });
});

test('AC2 adds an own product next to the catalog ones', async ({ page }) => {
  await open(page, POKEMON_30);
  const count = page.locator('app-product-count');
  const before = Number((await count.textContent())?.match(/\d+/)?.[0]);
  await page.getByRole('button', { name: 'Añadir producto' }).click();
  await field(page, 'Nombre').fill('Caja propia');
  await field(page, 'Sobres').fill('10');
  await dialog(page).getByRole('button', { name: 'Guardar' }).click();
  await expect(count).toHaveText(`${before + 1} productos`);
  await expect(page.getByRole('main').getByRole('listitem').last()).toContainText('Caja propia');
});

test('AC3 edits a catalog product, keeps its data and restores it', async ({ page }) => {
  await seed(page, {
    [expansionKey('30-aniversario')]: {
      ...DATA,
      findings: [FINDING],
      products: { [ETB_ID]: { notes: 'Mi nota' } },
    },
  });
  await open(page, POKEMON_30);
  await details(page, ETB);
  await expect(item(page, ETB).getByRole('button', { name: 'Restaurar producto' })).toHaveCount(0);
  await item(page, ETB)
    .getByRole('button', { name: `Editar producto ${ETB}`, exact: true })
    .click();
  await expect(field(page, 'Nombre')).toHaveValue(ETB);
  await field(page, 'Nombre').fill('ETB grande');
  await field(page, 'Sobres').fill('10');
  await field(page, 'PVP (opcional)').fill('70');
  await field(page, 'Euros del valor 1 del extra 1').fill('3');
  await dialog(page).getByRole('button', { name: 'Guardar' }).click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(item(page, 'ETB grande')).toContainText('10 sobres');
  await expect(item(page, 'ETB grande')).toContainText('PVP 70,00 €');
  const data = await stored(page, expansionKey('30-aniversario'));
  expect(data.findings).toEqual([FINDING]);
  expect(data.products[ETB_ID]).toMatchObject({ notes: 'Mi nota' });
  expect(Object.keys(data.products[ETB_ID].edits).sort()).toEqual([
    'extras',
    'name',
    'packs',
    'pvp',
  ]);
  const catalog = await page.evaluate(() =>
    fetch('/data/30-aniversario.json').then((response) => response.text()),
  );
  expect(catalog).toContain(`${ETB};9;59,95`);
  await item(page, 'ETB grande').getByRole('button', { name: 'Restaurar producto' }).click();
  await expect(dialog(page)).toContainText('«ETB grande»');
  await dialog(page).getByRole('button', { name: 'Restaurar' }).click();
  await expect(item(page, ETB)).toContainText('PVP 59,95 €');
  await expect(item(page, ETB)).toContainText('Mi nota');
  expect((await stored(page, expansionKey('30-aniversario'))).products[ETB_ID]).toEqual({
    notes: 'Mi nota',
  });
});

test('AC3b empties the PVP of a catalog product and restores it', async ({ page }) => {
  await open(page, POKEMON_30);
  await details(page, ETB);
  await item(page, ETB).getByRole('button', { name: 'Editar producto' }).click();
  await field(page, 'PVP (opcional)').fill('');
  await dialog(page).getByRole('button', { name: 'Guardar' }).click();
  await expect(item(page, ETB)).toContainText('PVP desconocido');
  await page.reload();
  await expect(item(page, ETB)).toContainText('PVP desconocido');
  await details(page, ETB);
  await item(page, ETB).getByRole('button', { name: 'Restaurar producto' }).click();
  await dialog(page).getByRole('button', { name: 'Restaurar' }).click();
  await expect(item(page, ETB)).toContainText('PVP 59,95 €');
});

test('AC5 shows the error next to the field and saves nothing', async ({ page }) => {
  await open(page, POKEMON_30);
  await page.getByRole('button', { name: 'Añadir producto' }).click();
  await field(page, 'Nombre').fill(ETB.toUpperCase());
  await field(page, 'Sobres').fill('1,5');
  await dialog(page).getByRole('button', { name: 'Guardar' }).click();
  await expect(dialog(page)).toContainText('Ya hay un producto con ese nombre en esta expansión.');
  await expect(dialog(page)).toContainText('Escribe un número entero de sobres, 0 o más.');
  await expect(field(page, 'Sobres')).toHaveAttribute('aria-invalid', 'true');
  expect(await stored(page, expansionKey('30-aniversario'))).toBeUndefined();
});

test('AC9 keeps the form and the saved data when it cannot save', async ({ page }) => {
  await open(page, POKEMON_30);
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError');
    };
  });
  await page.getByRole('button', { name: 'Añadir producto' }).click();
  await field(page, 'Nombre').fill('Caja propia');
  await field(page, 'Sobres').fill('10');
  await dialog(page).getByRole('button', { name: 'Guardar' }).click();
  await expect(dialog(page).getByText('No se ha podido guardar.', { exact: false })).toBeVisible();
  await expect(field(page, 'Nombre')).toHaveValue('Caja propia');
  await expect(item(page, 'Caja propia')).toHaveCount(0);
});

test('AC6 deletes an own product with its data after confirming', async ({ page }) => {
  await seed(page, {
    [expansionKey('30-aniversario')]: {
      ...DATA,
      findings: [{ ...FINDING, productId: OWN_ID }, FINDING],
      products: {
        [OWN_ID]: {
          own: OWN,
          notes: 'Nota',
          photo: `data:image/png;base64,${PNG.toString('base64')}`,
        },
      },
    },
  });
  await open(page, POKEMON_30);
  const count = page.locator('app-product-count');
  const before = Number((await count.textContent())?.match(/\d+/)?.[0]);
  await details(page, ETB);
  await expect(item(page, ETB).getByRole('button', { name: /^Borrar producto/ })).toHaveCount(0);
  await details(page, 'Caja propia');
  const remove = item(page, 'Caja propia').getByRole('button', {
    name: 'Borrar producto Caja propia',
    exact: true,
  });
  await remove.click();
  await expect(dialog(page)).toContainText('«Caja propia»');
  await dialog(page).getByRole('button', { name: 'Cancelar' }).click();
  await expect(item(page, 'Caja propia')).toBeVisible();
  await expect(remove).toBeFocused();
  await remove.click();
  await dialog(page).getByRole('button', { name: 'Borrar' }).click();
  await expect(item(page, 'Caja propia')).toHaveCount(0);
  await expect(count).toHaveText(`${before - 1} productos`);
  const data = await stored(page, expansionKey('30-aniversario'));
  expect(data.products).toEqual({});
  expect(data.findings).toEqual([FINDING]);
});

test('AC7 uploads a photo, keeps it and removes it', async ({ page }) => {
  await open(page, POKEMON_30);
  const picture = item(page, ETB).locator('app-picture img');
  const asset = await picture.getAttribute('src');
  await details(page, ETB);
  await item(page, ETB)
    .getByRole('button', { name: `Cambiar foto ${ETB}`, exact: true })
    .click();
  const file = dialog(page).locator('input[type="file"]');
  await file.setInputFiles({
    name: 'foto.svg',
    mimeType: 'image/svg+xml',
    buffer: Buffer.from('<svg/>'),
  });
  await expect(
    dialog(page).getByText('Solo se admiten imágenes PNG, JPEG, WebP o GIF.'),
  ).toBeVisible();
  await file.setInputFiles({
    name: 'grande.png',
    mimeType: 'image/png',
    buffer: Buffer.alloc(5 * 1024 * 1024 + 1),
  });
  await expect(dialog(page).getByText('La imagen supera los 5 MB.')).toBeVisible();
  await file.setInputFiles({ name: 'foto.png', mimeType: 'image/png', buffer: PNG });
  await expect(
    dialog(page).getByText('Imagen subida: solo se guarda en este navegador.'),
  ).toBeVisible();
  await dialog(page).getByRole('button', { name: 'Guardar' }).click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(
    item(page, ETB).getByRole('button', { name: `Cambiar foto ${ETB}`, exact: true }),
  ).toBeFocused();
  await expect(picture).toHaveAttribute('src', /^data:image\/webp;base64,/);
  await page.reload();
  await expect(picture).toHaveAttribute('src', /^data:image\/webp;base64,/);
  await details(page, ETB);
  await item(page, ETB)
    .getByRole('button', { name: `Cambiar foto ${ETB}`, exact: true })
    .click();
  await dialog(page).getByRole('button', { name: 'Quitar imagen' }).click();
  await dialog(page).getByRole('button', { name: 'Guardar' }).click();
  await expect(picture).toHaveAttribute('src', asset ?? '');
  expect(await stored(page, expansionKey('30-aniversario'))).toMatchObject({ products: {} });
});

test('AC8 writes notes, keeps them and empties them', async ({ page }) => {
  await open(page, POKEMON_30);
  await details(page, ETB);
  const edit = item(page, ETB).getByRole('button', {
    name: `Editar observaciones ${ETB}`,
    exact: true,
  });
  await edit.click();
  await dialog(page).getByRole('textbox', { name: 'Observaciones' }).fill('Comprada en la feria');
  await dialog(page).getByRole('button', { name: 'Guardar' }).click();
  await expect(item(page, ETB)).toContainText('Tus observaciones: Comprada en la feria');
  await expect(edit).toBeFocused();
  await page.reload();
  await details(page, ETB);
  await expect(item(page, ETB)).toContainText('Tus observaciones: Comprada en la feria');
  await edit.click();
  await expect(dialog(page).getByRole('textbox', { name: 'Observaciones' })).toHaveValue(
    'Comprada en la feria',
  );
  await dialog(page).getByRole('textbox', { name: 'Observaciones' }).fill('   ');
  await dialog(page).getByRole('button', { name: 'Guardar' }).click();
  await expect(item(page, ETB)).not.toContainText('Tus observaciones');
});

test('AC5 refuses the name of an own product, ignoring case', async ({ page }) => {
  await seed(page, {
    [expansionKey('30-aniversario')]: { ...DATA, products: { [OWN_ID]: { own: OWN } } },
  });
  await open(page, POKEMON_30);
  await page.getByRole('button', { name: 'Añadir producto' }).click();
  await field(page, 'Nombre').fill('caja PROPIA');
  await field(page, 'Sobres').fill('1');
  await dialog(page).getByRole('button', { name: 'Guardar' }).click();
  await expect(dialog(page)).toContainText('Ya hay un producto con ese nombre en esta expansión.');
});

test('AC12 names each button after its own product', async ({ page }) => {
  const product = (name: string) => ({ own: { ...OWN, name } });
  await seed(page, {
    [expansionKey('30-aniversario')]: {
      ...DATA,
      products: {
        '30-aniversario/own-caja': product('Caja'),
        '30-aniversario/own-caja-edit': product('Caja edit'),
        '30-aniversario/own-caja-photo': product('Caja photo'),
        '30-aniversario/own-caja-notes': product('Caja notes'),
        '30-aniversario/own-caja-remove': product('Caja remove'),
        '30-aniversario/own-caja-label': product('Caja label'),
        '30-aniversario/own-caja-result': product('Caja result'),
      },
    },
  });
  await open(page, POKEMON_30);
  for (const name of ['Caja', 'Caja edit', 'Caja photo', 'Caja notes', 'Caja remove']) {
    await details(page, name);
  }
  const repeated = await page.evaluate(() => {
    const ids = [...document.querySelectorAll('[id]')].map(({ id }) => id);
    return ids.filter((id, index) => ids.indexOf(id) !== index);
  });
  expect(repeated).toEqual([]);
  await expect(
    item(page, 'Caja').getByRole('button', { name: 'Editar producto Caja', exact: true }),
  ).toHaveCount(1);
  await expect(
    item(page, 'Caja edit').getByRole('button', { name: 'Editar producto Caja edit', exact: true }),
  ).toHaveCount(1);
});
