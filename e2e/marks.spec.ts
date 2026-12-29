import { Locator, Page, expect, test as base } from '@playwright/test';
import { cardDialog, flipCard, openFindings, showFrontButton } from './support/card';

const PIXEL = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
const POKEMON_30 = '/juegos/pokemon/30-aniversario/';
const ETB = 'ETB 9 sobres';
const ETB_ID = '30-aniversario/etb-9-sobres';
const KEY = 'boostermath.v2.expansion.30-aniversario';
const DATA = { seedRevision: 1, seedKeys: [], findings: [], rates: {} };
const BUTTONS = ['Favorito', 'Wishlist', 'Obtenido'];
const ERROR = 'Escribe un número entero igual o mayor que 1.';
const SAVE_FAILED = 'No se ha podido guardar.';
const BLOCKED = 'Esta acción ya no es posible.';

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
const seed = (page: Page, product: Record<string, unknown>) =>
  page.addInitScript(
    ([key, data]) => {
      if (!localStorage.length) localStorage.setItem(key as string, JSON.stringify({ v: 1, data }));
    },
    [KEY, { ...DATA, products: { [ETB_ID]: product } }],
  );
const stored = async (page: Page) =>
  JSON.parse((await page.evaluate((name) => localStorage.getItem(name), KEY)) ?? '{}').data
    ?.products?.[ETB_ID] ?? {};
const fillStorage = (page: Page) =>
  page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError');
    };
  });
const mark = (page: Page, name: string, product = ETB) =>
  page.getByRole('button', { name: `${name} ${product}`, exact: true });
const priority = (page: Page) =>
  page.getByRole('textbox', { name: `Prioridad ${ETB}`, exact: true });
const headings = (page: Page) => page.getByRole('main').locator('h2, h3');
const heading = (page: Page, level: number, name: string) =>
  page.getByRole('heading', { level, name, exact: true });
const obtainedTitle = (page: Page) =>
  page.getByRole('heading', { level: 2, name: 'Obtenidos', exact: true });
const expectPressed = async (page: Page, isPressed: boolean) => {
  for (const name of BUTTONS)
    await expect(mark(page, name)).toHaveAttribute('aria-pressed', `${isPressed}`);
};

test('AC1 keeps the three marks after reloading and changing expansion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, POKEMON_30);
  await expectPressed(page, false);
  for (const name of BUTTONS) await mark(page, name).click();
  await expectPressed(page, true);
  await page.reload();
  await expectPressed(page, true);
  const back = page.getByRole('main').getByRole('link', { name: /Pokémon/ });
  await back.click();
  await page.locator('a[href="/juegos/pokemon/caos-creciente"]').click();
  await expect(page).toHaveURL(/caos-creciente/);
  await expect(page.getByRole('button', { name: /^Favorito / }).first()).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await expect(mark(page, 'Favorito')).toHaveCount(0);
  await back.click();
  await page.locator('a[href="/juegos/pokemon/30-aniversario"]').click();
  await expectPressed(page, true);
});

test('AC2 unmarks each one and keeps it unmarked', async ({ page }) => {
  await seed(page, { isFavorite: true, isWished: true, isObtained: true });
  await open(page, POKEMON_30);
  await expectPressed(page, true);
  for (const name of BUTTONS) await mark(page, name).click();
  await expectPressed(page, false);
  await page.reload();
  await expectPressed(page, false);
});

test('AC3 shows the priority only on a favorite', async ({ page }) => {
  await open(page, POKEMON_30);
  await expect(priority(page)).toHaveCount(0);
  await mark(page, 'Favorito').click();
  await expect(priority(page)).toHaveValue('');
  await mark(page, 'Favorito').click();
  await expect(priority(page)).toHaveCount(0);
});

test('AC4 rejects what is not a whole number from 1 and announces it', async ({ page }) => {
  await seed(page, { isFavorite: true, priority: 2 });
  await open(page, POKEMON_30);
  await flipCard(page, ETB);
  await expect(priority(page)).toHaveValue('2');
  for (const text of ['0', '-1', '1,5', 'abc']) {
    await priority(page).fill(text);
    await expect(page.getByText(ERROR)).toHaveCount(0);
    await priority(page).press('Enter');
    await expect(page.getByRole('status').filter({ hasText: ERROR })).toBeVisible();
    await expect(priority(page)).toHaveAttribute('aria-invalid', 'true');
    await expect(priority(page)).toHaveAccessibleDescription(ERROR);
    expect((await stored(page)).priority).toBe(2);
  }
  await priority(page).fill('');
  await expect(page.getByText(ERROR)).toHaveCount(0);
  await priority(page).blur();
  await expect.poll(() => stored(page)).toEqual({ isFavorite: true });
  await expect(priority(page)).toHaveValue('');
});

test('AC4 saves on leaving or Enter, not on each key, and ignores the same value', async ({
  page,
}) => {
  await seed(page, { isFavorite: true });
  await open(page, POKEMON_30);
  await flipCard(page, ETB);
  await priority(page).pressSequentially('12');
  expect((await stored(page)).priority).toBeUndefined();
  await priority(page).press('Enter');
  await expect.poll(async () => (await stored(page)).priority).toBe(12);
  await priority(page).press('Enter');
  await priority(page).blur();
  await expect(priority(page)).toHaveValue('12');
  await expect(page.getByText(SAVE_FAILED, { exact: false })).toHaveCount(0);
  await expect(page.getByText(BLOCKED, { exact: false })).toHaveCount(0);
  await priority(page).fill('3');
  await priority(page).blur();
  await expect.poll(async () => (await stored(page)).priority).toBe(3);
});

test('AC5 starts without priority after removing and marking the favorite again', async ({
  page,
}) => {
  await seed(page, { isFavorite: true, priority: 2 });
  await open(page, POKEMON_30);
  await mark(page, 'Favorito').click();
  await mark(page, 'Favorito').click();
  await expect(priority(page)).toHaveValue('');
});

test('AC12 moves the obtained under its title and back to its place', async ({ page }) => {
  await open(page, POKEMON_30);
  await expect(obtainedTitle(page)).toHaveCount(0);
  const names = await headings(page).allTextContents();
  const [first, ...rest] = names;
  await mark(page, 'Obtenido', first).click();
  await expect(headings(page)).toHaveText([...rest, 'Obtenidos', first]);
  await expect(heading(page, 3, first)).toBeVisible();
  await expect(heading(page, 2, rest[0])).toBeVisible();
  await page.reload();
  await expect(headings(page)).toHaveText([...rest, 'Obtenidos', first]);
  await mark(page, 'Obtenido', first).click();
  await expect(headings(page)).toHaveText(names);
});

for (const { name, isPressed } of [
  { name: 'Favorito', isPressed: true },
  { name: 'Wishlist', isPressed: false },
  { name: 'Obtenido', isPressed: false },
]) {
  test(`AC16 warns and keeps ${name} as saved when it cannot save`, async ({ page }) => {
    await seed(page, { isFavorite: true, priority: 2 });
    await open(page, POKEMON_30);
    const names = await headings(page).allTextContents();
    await fillStorage(page);
    await expect(page.getByText(SAVE_FAILED, { exact: false })).toHaveCount(0);
    await mark(page, name).click();
    await expect(page.getByText(SAVE_FAILED, { exact: false })).toBeVisible();
    await expect(mark(page, name)).toHaveAttribute('aria-pressed', `${isPressed}`);
    await expect(headings(page)).toHaveText(names);
  });
}

test('AC16 warns and shows the saved priority when it cannot save', async ({ page }) => {
  await seed(page, { isFavorite: true, priority: 2 });
  await open(page, POKEMON_30);
  await flipCard(page, ETB);
  await fillStorage(page);
  await expect(page.getByText(SAVE_FAILED, { exact: false })).toHaveCount(0);
  await priority(page).fill('5');
  await priority(page).press('Enter');
  await expect(page.getByText(SAVE_FAILED, { exact: false })).toBeVisible();
  await expect(priority(page)).toHaveValue('2');
});

test('AC20b keeps the focus on the button when the card moves', async ({ page }) => {
  await open(page, POKEMON_30);
  await mark(page, 'Obtenido').focus();
  await page.keyboard.press('Space');
  await expect(obtainedTitle(page)).toBeVisible();
  await expect(mark(page, 'Obtenido')).toHaveAttribute('aria-pressed', 'true');
  await expect(mark(page, 'Obtenido')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(obtainedTitle(page)).toHaveCount(0);
  await expect(mark(page, 'Obtenido')).toBeFocused();
});

const MINI = 'Minilata 2 sobres';
const MINI_ID = '30-aniversario/minilata-2-sobres';
const BLISTER = 'Blíster 2 sobres (Knock Out)';
const BLISTER_ID = '30-aniversario/blister-2-sobres-knock-out';
const EXPANSION = 'Celebración 30.º Aniversario (30th Celebration, 30C)';
const CHAOS_ID = 'caos-creciente/sobre-suelto';
const CHAOS = 'Sobre suelto';
const CHAOS_EXPANSION = 'Megaevolución: Caos Creciente (Chaos Rising, CRI) · Ninja Spinner (M4)';
const OWN = 'Caja propia';
const OWN_PRODUCT = {
  name: OWN,
  packs: 10,
  pvp: null,
  extras: [],
  origin: '',
  language: 'ES',
  date: '',
  image: '',
};
const OWN_ID = 'mia/own-caja-propia';
const LIBRARY = {
  games: [{ id: 'mio', name: 'Mi juego', icon: '🔥', image: '' }],
  gameEdits: {},
  hiddenGames: [] as string[],
  expansions: [
    {
      id: 'mia',
      gameId: 'mio',
      name: 'Mi expansión',
      query: 'Mi expansión',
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
const VIEWS = [
  { path: '/favorites', title: 'Favoritos', button: 'Favorito', flag: 'isFavorite' },
  { path: '/wishlist', title: 'Wishlist', button: 'Wishlist', flag: 'isWished' },
  { path: '/obtained', title: 'Obtenidos', button: 'Obtenido', flag: 'isObtained' },
];
const seedAll = (
  page: Page,
  expansions: Record<string, Record<string, unknown>>,
  library: typeof LIBRARY | null = null,
) =>
  page.addInitScript(
    (entries) => {
      if (localStorage.length) return;
      for (const [key, data] of entries) {
        localStorage.setItem(key as string, JSON.stringify({ v: 1, data }));
      }
    },
    [
      ...Object.entries(expansions).map(([id, products]) => [
        `boostermath.v2.expansion.${id}`,
        { ...DATA, products },
      ]),
      ...(library ? [['boostermath.v2.library', library]] : []),
    ],
  );
const title = (page: Page, name: string) =>
  page.getByRole('heading', { level: 1, name, exact: true });
const header = (page: Page, name: string) =>
  page.getByRole('banner').getByRole('link', { name, exact: true });
const card = (page: Page, name: string) =>
  page.getByRole('listitem').filter({ has: page.getByRole('heading', { name, exact: true }) });
const nextFrames = (page: Page) =>
  page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
  );

for (const { from, to, key, expected } of [
  { from: 1, to: '3', key: 'Enter', expected: [MINI, ETB] },
  { from: 1, to: '3', key: 'Tab', expected: [MINI, ETB] },
  { from: 3, to: '1', key: 'Enter', expected: [ETB, MINI] },
]) {
  test(`AC5b reorders from ${from} to ${to} and keeps the focus after ${key}`, async ({ page }) => {
    await seedAll(page, {
      '30-aniversario': {
        [ETB_ID]: { isFavorite: true, priority: from },
        [MINI_ID]: { isFavorite: true, priority: 2 },
      },
    });
    await open(page, '/favorites');
    await expect(headings(page)).toHaveText(from < 2 ? [ETB, MINI] : [MINI, ETB]);
    await flipCard(page, ETB);
    await priority(page).fill(to);
    await priority(page).press(key);
    await expect(headings(page)).toHaveText(expected);
    await expect(priority(page)).toBeFocused();
    await expect(priority(page)).toHaveValue(to);
    expect((await stored(page)).priority).toBe(Number(to));
  });
}

const seedPair = (page: Page, from: number) =>
  seedAll(page, {
    '30-aniversario': {
      [ETB_ID]: { isFavorite: true, priority: from },
      [MINI_ID]: { isFavorite: true, priority: 2 },
    },
  });
const priceOf = (page: Page, product: string) =>
  page.getByRole('textbox', { name: `Precio en tienda (€) ${product}`, exact: true });
const toFront = async (page: Page, product: string) => {
  if (product === ETB) await slowClick(page, showFrontButton(page, ETB));
};
const slowClick = async (page: Page, target: Locator) => {
  await target.hover();
  await page.mouse.down();
  await nextFrames(page);
  await page.mouse.up();
};

for (const { from, to, product } of [
  { from: 1, to: '3', product: MINI },
  { from: 3, to: '1', product: MINI },
  { from: 1, to: '3', product: ETB },
  { from: 3, to: '1', product: ETB },
]) {
  const where = `from ${from} to ${to} on ${product}`;

  test(`AC5b leaves the focus where the pointer goes, ${where}`, async ({ page }) => {
    await seedPair(page, from);
    await open(page, '/favorites');
    await flipCard(page, ETB);
    await priority(page).fill(to);
    await toFront(page, product);
    await slowClick(page, priceOf(page, product));
    await expect(headings(page)).toHaveText(from < 2 ? [MINI, ETB] : [ETB, MINI]);
    await nextFrames(page);
    await page.keyboard.type('45');
    await expect(priceOf(page, product)).toHaveValue('45');
    await expect(priority(page)).toHaveValue(to);
    expect((await stored(page)).priority).toBe(Number(to));
  });

  test(`AC5b completes the click on a mark before reordering, ${where}`, async ({ page }) => {
    await seedPair(page, from);
    await open(page, '/favorites');
    await flipCard(page, ETB);
    await priority(page).fill(to);
    await toFront(page, product);
    await slowClick(page, mark(page, 'Wishlist', product));
    await expect(headings(page)).toHaveText(from < 2 ? [MINI, ETB] : [ETB, MINI]);
    await expect(mark(page, 'Wishlist', product)).toHaveAttribute('aria-pressed', 'true');
    await nextFrames(page);
    await expect(mark(page, 'Wishlist', product)).toBeFocused();
    expect((await stored(page)).priority).toBe(Number(to));
  });
}

test('AC5b keeps the focus on the field after leaving with Shift+Tab', async ({ page }) => {
  await seedPair(page, 1);
  await open(page, '/favorites');
  await flipCard(page, ETB);
  await priority(page).click();
  await priority(page).fill('3');
  await priority(page).press('Shift+Tab');
  await expect(headings(page)).toHaveText([MINI, ETB]);
  await expect(priority(page)).toBeFocused();
});

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true });

  for (const { from, to } of [
    { from: 1, to: '3' },
    { from: 3, to: '1' },
  ]) {
    test(`AC5b leaves the focus where the finger taps, from ${from} to ${to}`, async ({ page }) => {
      await seedPair(page, from);
      await open(page, '/favorites');
      await flipCard(page, ETB);
      await priority(page).tap();
      await priority(page).fill(to);
      await showFrontButton(page, ETB).tap();
      await priceOf(page, ETB).tap();
      await expect(headings(page)).toHaveText(from < 2 ? [MINI, ETB] : [ETB, MINI]);
      await nextFrames(page);
      await expect(priceOf(page, ETB)).toBeFocused();
    });
  }
});

for (const path of ['/favorites', POKEMON_30]) {
  test(`AC5b does not trap Tab on ${path} when nothing moves`, async ({ page }) => {
    await seed(page, { isFavorite: true, priority: 2 });
    await open(page, path);
    await flipCard(page, ETB);
    await priority(page).fill('4');
    await priority(page).press('Tab');
    await expect.poll(async () => (await stored(page)).priority).toBe(4);
    await nextFrames(page);
    await expect(
      card(page, ETB).getByRole('button', { name: `Editar producto ${ETB}`, exact: true }),
    ).toBeFocused();
  });
}

test('AC6 sorts the favorites of two games by priority and then by name', async ({ page }) => {
  await seedAll(
    page,
    {
      '30-aniversario': {
        [MINI_ID]: { isFavorite: true },
        [ETB_ID]: { isFavorite: true, priority: 2 },
        [BLISTER_ID]: { isFavorite: true, isObtained: true },
      },
      mia: { [OWN_ID]: { own: OWN_PRODUCT, isFavorite: true, priority: 1 } },
    },
    LIBRARY,
  );
  await open(page, '/favorites');
  await expect(title(page, 'Favoritos')).toBeVisible();
  await expect(headings(page)).toHaveText([OWN, ETB, BLISTER, MINI]);
  await expect(page.getByRole('main').getByRole('heading', { level: 2 })).toHaveCount(4);
});

for (const { title: name, flag } of VIEWS.slice(1)) {
  test(`AC7 AC8 groups ${name} by game and expansion in catalog order`, async ({ page }) => {
    await seedAll(
      page,
      {
        '30-aniversario': {
          [ETB_ID]: { [flag]: true },
          [BLISTER_ID]: { [flag]: true, isObtained: true },
        },
        'caos-creciente': { [CHAOS_ID]: { [flag]: true } },
        mia: { [OWN_ID]: { own: OWN_PRODUCT, [flag]: true } },
      },
      LIBRARY,
    );
    await open(page, POKEMON_30);
    await header(page, name).click();
    await expect(title(page, name)).toBeVisible();
    await expect(headings(page)).toHaveText([
      `Pokémon · ${EXPANSION}`,
      BLISTER,
      ETB,
      `Pokémon · ${CHAOS_EXPANSION}`,
      CHAOS,
      'Mi juego · Mi expansión',
      OWN,
    ]);
    await expect(heading(page, 2, `Pokémon · ${EXPANSION}`)).toBeVisible();
    for (const product of [BLISTER, ETB, CHAOS, OWN])
      await expect(heading(page, 3, product)).toBeVisible();
  });
}

for (const { path, title: name, button, flag } of VIEWS) {
  test(`AC9 removes from ${name} what is unmarked, down to the empty view`, async ({ page }) => {
    await seedAll(page, {
      '30-aniversario': { [ETB_ID]: { [flag]: true } },
      'caos-creciente': { [CHAOS_ID]: { [flag]: true } },
    });
    await open(page, path);
    const empty = page.getByRole('main').getByText(/^(No tienes|Todavía no)/);
    await expect(card(page, ETB)).toBeVisible();
    await expect(empty).toHaveCount(0);
    await mark(page, button).focus();
    await page.keyboard.press('Space');
    await expect(card(page, ETB)).toHaveCount(0);
    await expect(headings(page).filter({ hasText: EXPANSION })).toHaveCount(0);
    await expect(card(page, CHAOS)).toBeVisible();
    await expect(
      page
        .getByRole('main')
        .getByRole('status')
        .filter({ hasText: /^\s*1 producto\s*$/ }),
    ).toBeFocused();
    await expect(empty).toHaveCount(0);
    await mark(page, button, CHAOS).click();
    await expect(headings(page).filter({ hasNotText: 'Sobre vacío' })).toHaveCount(0);
    await expect(empty).toContainText(`«${button}»`);
    await expect(title(page, name)).toBeFocused();
  });

  test(`AC10 says on ${name} where each card comes from and links to it`, async ({ page }) => {
    await seed(page, { [flag]: true });
    await open(page, path);
    const link = card(page, ETB).getByRole('link', { name: `Pokémon · ${EXPANSION}`, exact: true });
    await link.click();
    await expect(page).toHaveURL(/\/juegos\/pokemon\/30-aniversario/);
    await expect(card(page, ETB)).toBeVisible();
    await expect(link).toHaveCount(0);
  });
}

test('AC11 calculates, adds a finding and edits from a view', async ({ page }) => {
  await seed(page, { isWished: true });
  await open(page, '/wishlist');
  const item = card(page, ETB);
  await item.getByRole('textbox', { name: `Precio en tienda (€) ${ETB}` }).fill('45');
  await expect(item.getByRole('status').first()).toHaveText(
    /^\s*Compra\s*3,50 €\/sobre con tu precio\s*$/,
  );
  await openFindings(page, ETB);
  const dialog = cardDialog(page, ETB);
  await dialog.getByRole('button', { name: 'Añadir hallazgo' }).click();
  await dialog.getByRole('textbox', { name: 'Tienda', exact: true }).fill('Tienda Nueva');
  await dialog.getByRole('textbox', { name: 'Precio (€)', exact: true }).fill('45');
  await dialog.getByRole('button', { name: 'Guardar' }).click();
  await expect(dialog.getByText('Tienda Nueva')).toBeVisible();
  await dialog.getByRole('button', { name: 'Cerrar' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(
    item.getByRole('button', { name: `Hallazgos · 1 de ${ETB}`, exact: true }),
  ).toBeVisible();
  await expect(item.getByText('Tienda Nueva')).toBeVisible();
  await item.getByRole('button', { name: `Editar producto ${ETB}`, exact: true }).click();
  const editor = page.getByRole('dialog');
  await editor.getByRole('textbox', { name: 'Nombre', exact: true }).fill('ETB renombrada');
  await editor.getByRole('button', { name: 'Guardar' }).click();
  await expect(card(page, 'ETB renombrada')).toBeVisible();
});

test('AC11 warns on a view when a card cannot save', async ({ page }) => {
  await seed(page, { isWished: true });
  await open(page, '/wishlist');
  await flipCard(page, ETB);
  await fillStorage(page);
  const warning = page.getByRole('main').getByText('no se pueden guardar', { exact: false });
  await expect(warning).toHaveCount(0);
  await card(page, ETB).getByRole('checkbox').click();
  await expect(warning).toBeVisible();
});

test('AC11 warns on a view when some saved data cannot be read', async ({ page }) => {
  await seed(page, { isWished: true });
  await page.addInitScript(() =>
    localStorage.setItem('boostermath.v2.expansion.caos-creciente', 'broken'),
  );
  await open(page, '/wishlist');
  await expect(card(page, ETB)).toBeVisible();
  await expect(
    page.getByRole('main').getByText('no se pueden guardar', { exact: false }),
  ).toBeVisible();
});

test('AC13 drops a deleted own product from every view', async ({ page }) => {
  await seedAll(page, {
    '30-aniversario': {
      '30-aniversario/own-caja-propia': {
        own: OWN_PRODUCT,
        isFavorite: true,
        isWished: true,
        isObtained: true,
      },
    },
  });
  for (const { path } of VIEWS) {
    await open(page, path);
    await expect(card(page, OWN)).toBeVisible();
  }
  await open(page, POKEMON_30);
  await flipCard(page, OWN);
  await card(page, OWN)
    .getByRole('button', { name: `Borrar producto ${OWN}`, exact: true })
    .click();
  await page.getByRole('dialog').getByRole('button', { name: 'Borrar', exact: true }).click();
  await expect(card(page, OWN)).toHaveCount(0);
  for (const { title: name } of VIEWS) {
    await header(page, name).click();
    await expect(title(page, name)).toBeVisible();
    await expect(headings(page).filter({ hasNotText: 'Sobre vacío' })).toHaveCount(0);
  }
});

test('AC14 hides the marks of a hidden game until it is shown again', async ({ page }) => {
  await seedAll(
    page,
    {
      '30-aniversario': { [ETB_ID]: { isFavorite: true, priority: 2, isWished: true } },
      mia: { [OWN_ID]: { own: OWN_PRODUCT, isFavorite: true } },
    },
    { ...LIBRARY, hiddenGames: ['pokemon'] },
  );
  await open(page, '/favorites');
  await expect(headings(page)).toHaveText([OWN]);
  await page.getByRole('banner').getByRole('link', { name: 'BoosterMath' }).click();
  await page.getByRole('button', { name: 'Mostrar juegos ocultos (1)' }).click();
  await header(page, 'Favoritos').click();
  await expect(headings(page)).toHaveText([ETB, OWN]);
  await expect(priority(page)).toHaveValue('2');
  await expect(mark(page, 'Wishlist')).toHaveAttribute('aria-pressed', 'true');
});

for (const { path, flag } of VIEWS) {
  test(`AC14b shows on ${path} what has loaded of a partial catalog`, async ({ page }) => {
    await page.route('**/data/gem-pack.json', (route) => route.abort());
    await seed(page, { [flag]: true });
    await open(page, path);
    await expect(card(page, ETB)).toBeVisible();
    await expect(page.getByText('Alguna expansión no se ha podido cargar.')).toBeVisible();
  });
}

test('AC15 shows the marks migrated from the old app', async ({ page }) => {
  await page.addInitScript(
    ([key, text]) => {
      if (!localStorage.length) localStorage.setItem(key, text);
    },
    [
      'boostermath.v1.s.30-aniversario',
      JSON.stringify({ fav: { [ETB]: 3 }, wish: { [ETB]: 1 }, sealed: { [ETB]: 1 } }),
    ],
  );
  await open(page, '/favorites');
  await expect(priority(page)).toHaveValue('3');
  await expectPressed(page, true);
  for (const { title: name } of VIEWS.slice(1)) {
    await header(page, name).click();
    await expect(title(page, name)).toBeVisible();
    await expectPressed(page, true);
  }
  await open(page, POKEMON_30);
  await expect(priority(page)).toHaveValue('3');
  await expectPressed(page, true);
});

test('AC18 links the three views from every page and marks the open one', async ({ page }) => {
  for (const start of ['/', '/?juego=pokemon', POKEMON_30, '/no-existe']) {
    await open(page, start);
    for (const { path, title: name } of VIEWS) {
      await expect(header(page, name)).toHaveAttribute('href', path);
      await expect(header(page, name)).not.toHaveAttribute('aria-current');
    }
  }
  for (const { path, title: name } of VIEWS) {
    await header(page, name).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(title(page, name)).toBeVisible();
    await expect(page).toHaveTitle(`${name} | BoosterMath`);
    await expect(header(page, name)).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('[aria-current="page"]')).toHaveCount(1);
  }
});

for (const { path, title: name } of VIEWS) {
  test(`AC17 keeps ${name} out of search engines and publishes no data`, async ({
    page,
    request,
  }) => {
    const published = await (await request.get(path)).text();
    expect(published).not.toContain(`<h1`);
    await open(page, path);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    await header(page, 'BoosterMath').click();
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });
}
