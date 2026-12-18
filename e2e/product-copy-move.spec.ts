import { Page, expect, test as base } from '@playwright/test';
import { button, dialog, stored } from './support/own-list';
import { chooseLanguage } from './support/nav';

const PIXEL = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
const PHOTO =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAE0lEQVR4nGP4z8DwnwGM/zMwAAAf7gP9NRsAMwAAAABJRU5ErkJggg==';
const SOURCE = '/juegos/pokemon/30-aniversario/';
const TARGET = '/juegos/mio/destino/';
const WIDTHS = [360, 1280];
const ETB = 'ETB 9 sobres';
const ETB_ID = '30-aniversario/etb-9-sobres';
const NAME = 'Caja propia';
const OWN_ID = '30-aniversario/own-caja-propia';
const LIBRARY_KEY = 'boostermath.v2.library';
const expansionKey = (id: string) => `boostermath.v2.expansion.${id}`;
const DATA = { seedRevision: 1, seedKeys: [], findings: [], products: {}, rates: {} };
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
  expansions: [expansion('destino', 'Destino')],
  expansionEdits: {},
  game: '',
  expansion: '',
  lastExpansions: {},
  recentExpansions: [],
};
const OWN = {
  name: NAME,
  packs: 10,
  pvp: { amount: 90, currency: 'EUR' },
  extras: [{ description: 'Promo', values: [{ language: 'ES', euros: 2 }] }],
  origin: 'Tienda oficial',
  language: 'ES',
  date: '',
  image: '',
};
const FINDING = {
  productId: OWN_ID,
  shop: 'Tienda',
  price: 50,
  url: 'https://shop.test/caja',
  isAvailable: true,
  language: 'ES',
  notes: '',
  history: [{ price: 60, at: 1 }],
};
const PRODUCT = {
  own: OWN,
  notes: 'Sellada',
  photo: PHOTO,
  isFavorite: true,
  priority: 1,
  isWished: true,
  isObtained: true,
};
const owned = {
  [LIBRARY_KEY]: LIBRARY,
  [expansionKey('30-aniversario')]: {
    ...DATA,
    findings: [FINDING],
    products: { [OWN_ID]: PRODUCT },
  },
};
const box = (name: string) => ({ own: { ...OWN, name } });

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
const fromAnotherTab = async (page: Page, key: string, data: unknown) => {
  const other = await page.context().newPage();
  await other.goto('/robots.txt');
  await other.evaluate(
    ([name, value]) => localStorage.setItem(name, value),
    [key, JSON.stringify({ v: 1, data })],
  );
  await other.close();
};
const snapshot = (page: Page) => page.evaluate(() => JSON.stringify({ ...localStorage }));
const item = (page: Page, name: string) =>
  page.getByRole('listitem').filter({ has: page.getByRole('heading', { name, exact: true }) });
const act = async (page: Page, name: string, action: string) => {
  await item(page, name).getByText('Detalles').click();
  await button(page, `${action} ${name}`).click();
};
const select = (page: Page, name: string) => dialog(page).getByRole('combobox', { name });
const chosen = (page: Page, name: string) =>
  select(page, name).getByRole('option', { selected: true });
const choose = async (page: Page, game: string, target: string) => {
  await select(page, 'Juego de destino').selectOption({ label: game });
  await select(page, 'Expansión de destino').selectOption({ label: target });
};
const newName = (page: Page) =>
  dialog(page).getByRole('textbox', { name: 'Nombre de la nueva expansión' });
const confirm = (page: Page) => dialog(page).getByRole('button', { name: 'Guardar' }).click();
const notice = (page: Page) =>
  page
    .getByRole('main')
    .getByRole('status')
    .filter({ hasText: /se ha (copiado|movido)/ });
const count = (page: Page) => page.locator('app-product-count');
const counted = async (page: Page) => Number((await count(page).textContent())?.match(/\d+/)?.[0]);
const BLOCKED = 'Esta acción ya no es posible.';

for (const width of WIDTHS) {
  test.describe(`at ${width} px`, () => {
    test.use({ viewport: { width, height: 800 } });

    test('AC1 AC9 copies an own product with all its data', async ({ page }) => {
      await seed(page, owned);
      await open(page, SOURCE);
      const before = await counted(page);
      const url = page.url();
      await act(page, NAME, 'Copiar a…');
      await expect(dialog(page)).toContainText(`Copiar «${NAME}»`);
      await expect(dialog(page)).toContainText('hallazgos con su historial (1)');
      await expect(dialog(page)).not.toContainText('dejará de estar');
      await choose(page, 'Mi juego', 'Destino');
      await confirm(page);
      await expect(dialog(page)).toHaveCount(0);
      await expect(notice(page)).toContainText(`«${NAME}» se ha copiado a Mi juego · Destino.`);
      await expect(page).toHaveURL(url);
      await expect(count(page)).toHaveText(`${before} productos`);
      await notice(page).getByRole('link', { name: 'Ir al destino' }).click();
      await expect(page).toHaveURL(new RegExp(`${TARGET}?$`));
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Destino');
      await expect(notice(page)).toHaveCount(0);
      await page.reload();
      await expect(item(page, NAME)).toContainText('PVP 90,00 €');
      await expect(item(page, NAME)).toContainText('10 sobres');
      const target = await stored(page, expansionKey('destino'));
      const id = 'destino/own-caja-propia';
      expect(target.products[id]).toEqual(PRODUCT);
      expect(target.findings).toEqual([{ ...FINDING, productId: id }]);
      const source = await stored(page, expansionKey('30-aniversario'));
      expect(source.products).toEqual({ [OWN_ID]: PRODUCT });
      expect(source.findings).toEqual([FINDING]);
    });

    test('AC2 AC14 copies an edited catalog product, which cannot be moved', async ({ page }) => {
      await seed(page, {
        [LIBRARY_KEY]: LIBRARY,
        [expansionKey('30-aniversario')]: {
          ...DATA,
          products: { [ETB_ID]: { edits: { name: 'ETB editada', packs: 12 } } },
        },
      });
      await open(page, SOURCE);
      await item(page, 'ETB editada').getByText('Detalles').click();
      await expect(button(page, 'Copiar a… ETB editada')).toBeVisible();
      await expect(button(page, 'Mover a… ETB editada')).toHaveCount(0);
      await button(page, 'Copiar a… ETB editada').click();
      await choose(page, 'Mi juego', 'Destino');
      await confirm(page);
      await expect(notice(page)).toContainText('«ETB editada» se ha copiado');
      const target = await stored(page, expansionKey('destino'));
      expect(target.products['destino/own-etb-editada'].own).toMatchObject({
        name: 'ETB editada',
        packs: 12,
      });
      expect((await stored(page, expansionKey('30-aniversario'))).products).toEqual({
        [ETB_ID]: { edits: { name: 'ETB editada', packs: 12 } },
      });
      await open(page, TARGET);
      await item(page, 'ETB editada').getByText('Detalles').click();
      await expect(button(page, 'Mover a… ETB editada')).toBeVisible();
      await expect(button(page, 'Borrar producto ETB editada')).toBeVisible();
      await expect(button(page, 'Restaurar producto ETB editada')).toHaveCount(0);
      await expect(item(page, ETB)).toHaveCount(0);
    });

    test('AC3 moves an own product with everything it has', async ({ page }) => {
      await seed(page, owned);
      await open(page, SOURCE);
      const before = await counted(page);
      await act(page, NAME, 'Mover a…');
      await expect(dialog(page)).toContainText('El producto dejará de estar en «');
      await choose(page, 'Mi juego', 'Destino');
      await confirm(page);
      await expect(dialog(page)).toHaveCount(0);
      await expect(notice(page)).toContainText(`«${NAME}» se ha movido a Mi juego · Destino.`);
      await expect(item(page, NAME)).toHaveCount(0);
      await expect(count(page)).toHaveText(`${before - 1} productos`);
      await expect(count(page)).toBeFocused();
      const source = await stored(page, expansionKey('30-aniversario'));
      expect(source.products).toEqual({});
      expect(source.findings).toEqual([]);
      const target = await stored(page, expansionKey('destino'));
      expect(target.products['destino/own-caja-propia']).toEqual(PRODUCT);
      await open(page, TARGET);
      await expect(count(page)).toHaveText('1 producto');
      await open(page, '/favorites/');
      await expect(item(page, NAME)).toHaveCount(1);
      await expect(item(page, NAME)).toContainText('Mi juego · Destino');
    });

    test('AC3 AC9 moves a product from a marks view', async ({ page }) => {
      await seed(page, owned);
      await open(page, '/favorites/');
      await act(page, NAME, 'Mover a…');
      await choose(page, 'Mi juego', 'Destino');
      await confirm(page);
      await expect(notice(page)).toContainText(`«${NAME}» se ha movido a Mi juego · Destino.`);
      await expect(item(page, NAME)).toHaveCount(1);
      await expect(item(page, NAME)).toContainText('Mi juego · Destino');
      await notice(page).getByRole('link', { name: 'Ir al destino' }).click();
      await expect(page).toHaveURL(new RegExp(`${TARGET}?$`));
      await expect(item(page, NAME)).toHaveCount(1);
    });

    test('AC4 keeps the original when the copy is edited and deleted', async ({ page }) => {
      await seed(page, owned);
      await open(page, SOURCE);
      await act(page, NAME, 'Copiar a…');
      await choose(page, 'Mi juego', 'Destino');
      await confirm(page);
      await expect(notice(page)).toContainText('se ha copiado');
      await open(page, TARGET);
      await act(page, NAME, 'Editar producto');
      await dialog(page).getByRole('textbox', { name: 'Sobres', exact: true }).fill('5');
      await confirm(page);
      await expect(item(page, NAME)).toContainText('5 sobres');
      await button(page, `Borrar producto ${NAME}`).click();
      await dialog(page).getByRole('button', { name: 'Borrar' }).click();
      await expect(item(page, NAME)).toHaveCount(0);
      const source = await stored(page, expansionKey('30-aniversario'));
      expect(source.products).toEqual({ [OWN_ID]: PRODUCT });
      expect(source.findings).toEqual([FINDING]);
    });

    test('AC5 offers every visible destination but the source', async ({ page }) => {
      await seed(page, owned);
      await open(page, SOURCE);
      const title = (await page.getByRole('heading', { level: 1 }).textContent())?.trim() ?? '';
      await act(page, NAME, 'Copiar a…');
      const games = select(page, 'Juego de destino').getByRole('option');
      await expect(games.filter({ hasText: 'Mi juego' })).toHaveCount(1);
      await expect(games.filter({ hasText: 'Pokémon' })).toHaveCount(1);
      const targets = select(page, 'Expansión de destino').getByRole('option');
      await expect(targets.filter({ hasText: 'Nueva expansión' })).toHaveCount(1);
      await expect(targets.getByText(title, { exact: true })).toHaveCount(0);
      await choose(page, 'Mi juego', 'Destino');
      await select(page, 'Juego de destino').selectOption({ label: 'Pokémon' });
      await expect(select(page, 'Expansión de destino')).toHaveValue('');
      await confirm(page);
      await expect(dialog(page)).toContainText('Este campo es obligatorio.');
      expect(await stored(page, expansionKey('destino'))).toBeUndefined();
    });

    test('AC5 does not offer a hidden game', async ({ page }) => {
      await seed(page, {
        [LIBRARY_KEY]: { ...LIBRARY, hiddenGames: ['pokemon'] },
        [expansionKey('destino')]: { ...DATA, products: { 'destino/own-caja-propia': box(NAME) } },
      });
      await open(page, TARGET);
      await act(page, NAME, 'Copiar a…');
      const games = select(page, 'Juego de destino').getByRole('option');
      await expect(games).toHaveCount(1);
      await expect(games).toHaveText('Mi juego');
    });

    test('AC6 numbers a repeated name and announces it', async ({ page }) => {
      await seed(page, {
        ...owned,
        [expansionKey('destino')]: {
          ...DATA,
          products: {
            'destino/own-caja-propia': box(NAME),
            'destino/own-caja-propia-2': box(`${NAME} (2)`),
          },
        },
      });
      await open(page, SOURCE);
      await act(page, NAME, 'Copiar a…');
      await choose(page, 'Mi juego', 'Destino');
      await confirm(page);
      await expect(notice(page)).toContainText(`«${NAME} (3)» se ha copiado`);
      await open(page, TARGET);
      for (const name of [NAME, `${NAME} (2)`, `${NAME} (3)`]) {
        await expect(item(page, name)).toHaveCount(1);
      }
    });

    test('AC7 changes nothing on cancel or Escape', async ({ page }) => {
      await seed(page, owned);
      await open(page, SOURCE);
      await item(page, NAME).getByText('Detalles').click();
      const before = await snapshot(page);
      for (const close of [
        () => dialog(page).getByRole('button', { name: 'Cancelar' }).click(),
        () => page.keyboard.press('Escape'),
      ]) {
        await button(page, `Mover a… ${NAME}`).click();
        await select(page, 'Expansión de destino').selectOption({ label: 'Nueva expansión' });
        await newName(page).fill('A medias');
        await close();
        await expect(dialog(page)).toHaveCount(0);
        expect(await snapshot(page)).toBe(before);
      }
      await expect(page.getByRole('main').getByText(BLOCKED)).toHaveCount(0);
    });

    test('AC7 does not warn on cancel after another tab changed the product', async ({ page }) => {
      await seed(page, owned);
      await open(page, SOURCE);
      await act(page, NAME, 'Mover a…');
      await choose(page, 'Mi juego', 'Destino');
      await fromAnotherTab(page, expansionKey('30-aniversario'), {
        ...DATA,
        findings: [FINDING],
        products: { [OWN_ID]: { ...PRODUCT, notes: 'Otra nota' } },
      });
      await expect(item(page, NAME)).toContainText('Otra nota');
      await dialog(page).getByRole('button', { name: 'Cancelar' }).click();
      await expect(dialog(page)).toHaveCount(0);
      await expect(page.getByRole('main').getByText(BLOCKED)).toHaveCount(0);
    });

    test('AC8 keeps the form and the data when it cannot save', async ({ page }) => {
      await seed(page, owned);
      await open(page, SOURCE);
      await act(page, NAME, 'Mover a…');
      await select(page, 'Expansión de destino').selectOption({ label: 'Nueva expansión' });
      await newName(page).fill('Sin sitio');
      const before = await snapshot(page);
      await page.evaluate((full) => {
        const setItem = Storage.prototype.setItem;
        Storage.prototype.setItem = function (this: Storage, key, value) {
          if (key === full) throw new DOMException('full', 'QuotaExceededError');
          setItem.call(this, key, value);
        };
      }, expansionKey('sin-sitio'));
      await confirm(page);
      await expect(dialog(page)).toContainText('No se ha podido guardar.');
      await expect(newName(page)).toHaveValue('Sin sitio');
      expect(await snapshot(page)).toBe(before);
      await expect(item(page, NAME)).toHaveCount(1);
    });

    test('AC8 refuses a product that another tab changed', async ({ page }) => {
      await seed(page, owned);
      await open(page, SOURCE);
      await act(page, NAME, 'Mover a…');
      await choose(page, 'Mi juego', 'Destino');
      await fromAnotherTab(page, expansionKey('30-aniversario'), {
        ...DATA,
        findings: [FINDING],
        products: { [OWN_ID]: { ...PRODUCT, notes: 'Otra nota' } },
      });
      await expect(item(page, NAME)).toContainText('Otra nota');
      const before = await snapshot(page);
      await confirm(page);
      await expect(dialog(page)).toContainText(BLOCKED);
      expect(await snapshot(page)).toBe(before);
    });

    test('AC8 announces a product that another tab deleted', async ({ page }) => {
      await seed(page, owned);
      await open(page, SOURCE);
      await act(page, NAME, 'Mover a…');
      await choose(page, 'Mi juego', 'Destino');
      await fromAnotherTab(page, expansionKey('30-aniversario'), DATA);
      await expect(item(page, NAME)).toHaveCount(0);
      await expect(dialog(page)).toHaveCount(0);
      await expect(page.getByRole('main').getByText(BLOCKED)).toBeVisible();
      expect(await stored(page, expansionKey('destino'))).toBeUndefined();
    });

    test('AC8 refuses a destination that another tab deleted', async ({ page }) => {
      await seed(page, owned);
      await open(page, SOURCE);
      await act(page, NAME, 'Mover a…');
      await choose(page, 'Mi juego', 'Destino');
      await fromAnotherTab(page, LIBRARY_KEY, { ...LIBRARY, expansions: [] });
      await expect(
        select(page, 'Expansión de destino').getByRole('option', { name: 'Destino', exact: true }),
      ).toHaveCount(0);
      await expect(chosen(page, 'Expansión de destino')).toHaveText('Ya no disponible');
      const before = await snapshot(page);
      await confirm(page);
      await expect(dialog(page)).toContainText(BLOCKED);
      expect(await snapshot(page)).toBe(before);
    });

    test('AC8 keeps the name of a destination that another tab moved', async ({ page }) => {
      await seed(page, owned);
      await open(page, SOURCE);
      await act(page, NAME, 'Mover a…');
      await choose(page, 'Mi juego', 'Destino');
      await fromAnotherTab(page, LIBRARY_KEY, {
        ...LIBRARY,
        expansions: [{ ...expansion('destino', 'Destino'), gameId: 'pokemon' }],
      });
      await expect(chosen(page, 'Expansión de destino')).toHaveText('Destino');
      await confirm(page);
      await expect(notice(page)).toContainText(`«${NAME}» se ha movido a Pokémon · Destino.`);
    });

    test('AC8 never shows the id of a game that another tab deleted', async ({ page }) => {
      await seed(page, owned);
      await open(page, SOURCE);
      await act(page, NAME, 'Mover a…');
      await choose(page, 'Mi juego', 'Destino');
      await fromAnotherTab(page, LIBRARY_KEY, { ...LIBRARY, games: [], expansions: [] });
      await expect(chosen(page, 'Juego de destino')).toHaveText('Ya no disponible');
      await expect(chosen(page, 'Expansión de destino')).toHaveText('Ya no disponible');
    });

    test('AC10 translates a notice that is already on screen', async ({ page }) => {
      await seed(page, owned);
      await open(page, SOURCE);
      await act(page, NAME, 'Copiar a…');
      await choose(page, 'Mi juego', 'Destino');
      await confirm(page);
      await expect(notice(page)).toContainText(`«${NAME}» se ha copiado a Mi juego · Destino.`);
      await chooseLanguage(page, 'en');
      await expect(page.getByRole('main')).toContainText(
        `“${NAME}” was copied to Mi juego · Destino.`,
      );
      await expect(page.getByRole('link', { name: 'Go to the destination' })).toBeVisible();
    });

    test('AC9 AC15 creates the destination expansion with the product', async ({ page }) => {
      await seed(page, owned);
      await open(page, SOURCE);
      await act(page, NAME, 'Copiar a…');
      await select(page, 'Juego de destino').selectOption({ label: 'Mi juego' });
      await select(page, 'Expansión de destino').selectOption({ label: 'Nueva expansión' });
      const before = await snapshot(page);
      for (const [name, error] of [
        ['   ', 'Este campo es obligatorio.'],
        ['a'.repeat(121), 'Máximo 120 caracteres.'],
      ] as const) {
        await newName(page).fill(name);
        await confirm(page);
        await expect(dialog(page)).toContainText(error);
        expect(await snapshot(page)).toBe(before);
      }
      await newName(page).fill('Recién hecha');
      await confirm(page);
      await expect(notice(page)).toContainText('a Mi juego · Recién hecha.');
      await notice(page).getByRole('link', { name: 'Ir al destino' }).click();
      await expect(page).toHaveURL(/\/juegos\/mio\/recien-hecha\/?$/);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Recién hecha');
      await expect(item(page, NAME)).toHaveCount(1);
    });
  });
}
