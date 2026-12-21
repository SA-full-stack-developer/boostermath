import { Page, expect, test as base } from '@playwright/test';
import { mainNav, openPanel, panel } from './support/nav';
import { gamePicker } from './support/home';

const PIXEL = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
const BASE = 'http://localhost';
const LIBRARY_KEY = 'boostermath.v2.library';
const expansionKey = (id: string) => `boostermath.v2.expansion.${id}`;
const EMPTY_DATA = { seedRevision: 0, seedKeys: [], findings: [], products: {}, rates: {} };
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
const ownGame = { id: 'mio', name: 'Mi juego', icon: '🔥', image: '' };
const ownExpansion = (id: string, name: string, gameId = 'mio') => ({
  id,
  gameId,
  name,
  query: name,
  series: '',
  logo: '',
  releases: [],
  ideal: 6,
  max: 7.5,
  rates: {},
});

const test = base.extend<{ errors: string[] }>({
  errors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('console', (message) => {
        const isOwnPage = /\/juegos\/[^.]*\/?$/.test(
          new URL(message.location().url, BASE).pathname,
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
const stored = (page: Page, key: string) =>
  page.evaluate((name) => localStorage.getItem(name), key);
const heading = (page: Page) => page.getByRole('heading', { level: 1 });
const dialog = (page: Page) => page.getByRole('dialog');
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAE0lEQVR4nGP4z8DwnwGM/zMwAAAf7gP9NRsAMwAAAABJRU5ErkJggg==',
  'base64',
);

test.describe('games', () => {
  test('AC1 creates a game that stays after reloading', async ({ page }) => {
    await open(page, '/');
    await page.getByRole('button', { name: 'Nuevo juego' }).click();
    await expect(dialog(page)).toHaveAccessibleName('Nuevo juego');
    await dialog(page).getByRole('textbox', { name: 'Nombre' }).fill('  Lorcana  ');
    await dialog(page).getByRole('radio', { name: '🔥' }).check();
    await dialog(page).getByRole('button', { name: 'Guardar' }).click();
    await expect(page).toHaveURL(/\/juegos\/lorcana\/?$/);
    await expect(heading(page)).toHaveText('🔥Lorcana');
    await expect(page.getByText('Este juego todavía no tiene expansiones.')).toBeVisible();
    await page.reload();
    await expect(heading(page)).toHaveText('🔥Lorcana');
    await openPanel(page, 'Juegos');
    await expect(panel(page, 'Juegos').getByRole('link', { name: 'Lorcana' })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  });

  test('AC5 uploads an image for a game, keeps it and removes it', async ({ page }) => {
    await open(page, '/');
    await page.getByRole('button', { name: 'Nuevo juego' }).click();
    await dialog(page).getByRole('textbox', { name: 'Nombre' }).fill('Lorcana');
    const file = dialog(page).locator('input[type="file"]');
    await file.setInputFiles({
      name: 'logo.svg',
      mimeType: 'image/svg+xml',
      buffer: Buffer.from('<svg/>'),
    });
    await expect(
      dialog(page).getByText('Solo se admiten imágenes PNG, JPEG, WebP o GIF.'),
    ).toBeVisible();
    await file.setInputFiles({
      name: 'nota.png',
      mimeType: 'image/png',
      buffer: Buffer.from('nada'),
    });
    await expect(dialog(page).getByText('No se ha podido leer la imagen.')).toBeVisible();
    await file.setInputFiles({
      name: 'grande.png',
      mimeType: 'image/png',
      buffer: Buffer.alloc(5 * 1024 * 1024 + 1),
    });
    await expect(dialog(page).getByText('La imagen supera los 5 MB.')).toBeVisible();
    await file.setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: PNG });
    await expect(
      dialog(page).getByText('Imagen subida: solo se guarda en este navegador.'),
    ).toBeVisible();
    await dialog(page).getByRole('button', { name: 'Guardar' }).click();
    await expect(page).toHaveURL(/\/juegos\/lorcana\/?$/);
    const image = heading(page).locator('img');
    await expect(image).toHaveAttribute('src', /^data:image\/webp;base64,/);
    await page.reload();
    await expect(image).toHaveAttribute('src', /^data:image\/webp;base64,/);
    await page.getByRole('button', { name: 'Editar juego' }).click();
    await dialog(page).getByRole('button', { name: 'Quitar imagen' }).click();
    await dialog(page).getByRole('button', { name: 'Guardar' }).click();
    await expect(image).toHaveCount(0);
    await expect(heading(page)).toHaveText('⚡Lorcana');
  });

  test('AC4 keeps the form open with the error next to the field', async ({ page }) => {
    await open(page, '/');
    await page.getByRole('button', { name: 'Nuevo juego' }).click();
    const name = dialog(page).getByRole('textbox', { name: 'Nombre' });
    await dialog(page).getByRole('button', { name: 'Guardar' }).click();
    await expect(dialog(page).getByText('Este campo es obligatorio.')).toBeVisible();
    await expect(name).toHaveAttribute('aria-invalid', 'true');
    await name.fill('pokémon');
    await dialog(page).getByRole('button', { name: 'Guardar' }).click();
    await expect(dialog(page).getByText('Ya hay un juego con ese nombre.')).toBeVisible();
    await name.fill('x'.repeat(121));
    await dialog(page).getByRole('button', { name: 'Guardar' }).click();
    await expect(dialog(page).getByText('Máximo 120 caracteres.')).toBeVisible();
    await dialog(page).getByRole('textbox', { name: 'Enlace de la imagen' }).fill('ftp://x/y.png');
    await name.fill('Otro');
    await dialog(page).getByRole('button', { name: 'Guardar' }).click();
    await expect(
      dialog(page).getByText('El enlace debe empezar por http:// o https://.'),
    ).toBeVisible();
    expect(await stored(page, LIBRARY_KEY)).toBeNull();
  });

  test('AC13 closes with Escape and gives the focus back', async ({ page }) => {
    await open(page, '/');
    const opener = page.getByRole('button', { name: 'Nuevo juego' });
    await opener.click();
    await expect(dialog(page).getByRole('textbox', { name: 'Nombre' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toHaveCount(0);
    await expect(opener).toBeFocused();
  });

  test('AC6 deletes an own game with its expansions after confirming', async ({ page }) => {
    await seed(page, {
      [LIBRARY_KEY]: {
        ...LIBRARY,
        games: [ownGame],
        expansions: [ownExpansion('uno', 'Uno'), ownExpansion('dos', 'Dos')],
      },
      [expansionKey('uno')]: EMPTY_DATA,
      [expansionKey('dos')]: EMPTY_DATA,
      [expansionKey('30-aniversario')]: EMPTY_DATA,
    });
    await open(page, '/juegos/mio/');
    await page.getByRole('button', { name: 'Borrar juego' }).click();
    await expect(dialog(page)).toContainText('«Mi juego»');
    await expect(dialog(page)).toContainText('Uno');
    await expect(dialog(page)).toContainText('Dos');
    await dialog(page).getByRole('button', { name: 'Cancelar' }).click();
    await expect(heading(page)).toHaveText('🔥Mi juego');
    await page.getByRole('button', { name: 'Borrar juego' }).click();
    await dialog(page).getByRole('button', { name: 'Borrar', exact: true }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(mainNav(page).getByRole('link', { name: 'Juegos' })).toHaveAttribute(
      'href',
      /pokemon/,
    );
    await expect(mainNav(page).getByRole('link', { name: 'Mi juego' })).toHaveCount(0);
    expect(await stored(page, expansionKey('uno'))).toBeNull();
    expect(await stored(page, expansionKey('dos'))).toBeNull();
    expect(await stored(page, expansionKey('30-aniversario'))).not.toBeNull();
  });

  test('AC7 hides a catalog game and shows it again', async ({ page }) => {
    await seed(page, {
      [LIBRARY_KEY]: { ...LIBRARY, games: [ownGame] },
      [expansionKey('30-aniversario')]: { ...EMPTY_DATA, ideal: 5 },
    });
    await open(page, '/juegos/pokemon/');
    await page.getByRole('button', { name: 'Ocultar juego' }).click();
    await expect(dialog(page)).toContainText('volver a mostrarlo');
    await dialog(page).getByRole('button', { name: 'Ocultar', exact: true }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(mainNav(page).getByRole('link', { name: 'Juegos' })).not.toHaveAttribute(
      'href',
      /pokemon/,
    );
    await expect(mainNav(page).getByRole('link', { name: 'Pokémon' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Mostrar juegos ocultos (1)' }).click();
    await openPanel(page, 'Juegos');
    await expect(panel(page, 'Juegos').getByRole('link', { name: 'Pokémon' })).toBeVisible();
    await open(page, '/juegos/pokemon/30-aniversario/');
    await expect(page.getByRole('textbox', { name: 'Ideal' })).toHaveValue('5,00');
    const kept = JSON.parse((await stored(page, expansionKey('30-aniversario'))) ?? '{}');
    expect(kept.data.ideal).toBe(5);
  });

  test('AC7 never offers to remove the last visible game', async ({ page }) => {
    await open(page, '/juegos/pokemon/');
    await expect(page.getByRole('button', { name: 'Editar juego' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Ocultar juego' })).toHaveCount(0);
  });

  test('AC7b gives not found for a hidden game and its expansions', async ({ page }) => {
    await seed(page, {
      [LIBRARY_KEY]: {
        ...LIBRARY,
        games: [ownGame],
        hiddenGames: ['pokemon'],
        game: 'pokemon',
        expansion: '30-aniversario',
        lastExpansions: { pokemon: '30-aniversario' },
      },
    });
    await open(page, '/juegos/pokemon/');
    await expect(heading(page)).toHaveText('Página no encontrada');
    await open(page, '/juegos/pokemon/30-aniversario/');
    await expect(heading(page)).toHaveText('Página no encontrada');
    await open(page, '/');
    await expect(gamePicker(page).getByRole('button', { name: 'Pokémon' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Mostrar juegos ocultos (1)' }).click();
    await expect(gamePicker(page).getByRole('button', { name: 'Pokémon' })).toBeVisible();
    await open(page, '/juegos/pokemon/30-aniversario/');
    await expect(heading(page)).not.toHaveText('Página no encontrada');
  });

  test('AC10 keeps the form and the saved data when it cannot save', async ({ page }) => {
    await open(page, '/');
    await page.evaluate(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException('full', 'QuotaExceededError');
      };
    });
    await page.getByRole('button', { name: 'Nuevo juego' }).click();
    await dialog(page).getByRole('textbox', { name: 'Nombre' }).fill('Lorcana');
    await dialog(page).getByRole('button', { name: 'Guardar' }).click();
    await expect(
      dialog(page).getByText('No se ha podido guardar.', { exact: false }),
    ).toBeVisible();
    await expect(dialog(page).getByRole('textbox', { name: 'Nombre' })).toHaveValue('Lorcana');
    await expect(mainNav(page).getByRole('link', { name: 'Juegos' })).toHaveAttribute(
      'href',
      /pokemon/,
    );
    await expect(mainNav(page).getByRole('link', { name: 'Lorcana' })).toHaveCount(0);
  });
});

test.describe('expansions', () => {
  const POKEMON_30 = '/juegos/pokemon/30-aniversario/';
  const ORIGINAL = 'Celebración 30.º Aniversario (30th Celebration)';

  test('AC2 creates an expansion in an empty game', async ({ page }) => {
    await seed(page, { [LIBRARY_KEY]: { ...LIBRARY, games: [ownGame] } });
    await open(page, '/juegos/mio/');
    await expect(page.getByText('Este juego todavía no tiene expansiones.')).toBeVisible();
    await page.getByRole('button', { name: 'Nueva expansión' }).click();
    await dialog(page).getByRole('textbox', { name: 'Nombre' }).fill(' Primer capítulo ');
    await dialog(page).getByRole('button', { name: 'Guardar' }).click();
    await expect(page).toHaveURL(/\/juegos\/mio\/primer-capitulo\/?$/);
    await expect(heading(page)).toHaveText('Primer capítulo');
    await expect(page.getByText('Esta expansión todavía no tiene productos.')).toBeVisible();
    const saved = JSON.parse((await stored(page, LIBRARY_KEY)) ?? '{}').data.expansions[0];
    expect(saved).toMatchObject({ name: 'Primer capítulo', ideal: 6, max: 7.5, gameId: 'mio' });
    await page.reload();
    await expect(heading(page)).toHaveText('Primer capítulo');
  });

  test('AC3 edits a catalog expansion and restores it', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, POKEMON_30);
    await expect(page.getByRole('button', { name: 'Restaurar' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Borrar expansión' })).toHaveCount(0);
    const ideal = page.getByRole('textbox', { name: 'Ideal' });
    await ideal.fill('5');
    await ideal.blur();
    await expect
      .poll(async () => JSON.parse((await stored(page, expansionKey('30-aniversario'))) ?? '{}'))
      .toMatchObject({ data: { ideal: 5 } });
    await page.getByRole('button', { name: 'Editar expansión' }).click();
    await dialog(page).getByRole('textbox', { name: 'Nombre' }).fill('Treinta');
    await dialog(page).getByRole('textbox', { name: 'Serie (opcional)' }).fill('Escarlata');
    await dialog(page).getByLabel('Fecha 1').fill('2026-10-01');
    await dialog(page).getByRole('button', { name: 'Guardar' }).click();
    await expect(dialog(page)).toHaveCount(0);
    await expect(heading(page)).toHaveText('Treinta');
    await expect(page.getByText('Escarlata')).toBeVisible();
    await expect(page.getByText('Europa 1 oct 2026')).toBeVisible();
    await open(page, '/juegos/pokemon/');
    const card = page.getByRole('link', { name: /Treinta/ });
    await expect(card).toContainText('1 oct 2026');
    await expect(page.getByRole('link', { name: new RegExp(ORIGINAL.slice(0, 12)) })).toHaveCount(
      0,
    );
    const edits = JSON.parse((await stored(page, LIBRARY_KEY)) ?? '{}').data.expansionEdits;
    expect(Object.keys(edits['30-aniversario']).sort()).toEqual(['name', 'releases', 'series']);
    await card.click();
    await page.getByRole('button', { name: 'Restaurar' }).click();
    await expect(dialog(page)).toContainText('«Treinta»');
    await dialog(page).getByRole('button', { name: 'Restaurar' }).click();
    await expect(heading(page)).toHaveText(ORIGINAL);
    await expect(page.getByText('Escarlata')).toHaveCount(0);
    await expect(page.getByText('Europa 16 sept 2026')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Restaurar' })).toHaveCount(0);
    await expect(ideal).toHaveValue('5,00');
    await page.reload();
    await expect(heading(page)).toHaveText(ORIGINAL);
    await expect(ideal).toHaveValue('5,00');
    await open(page, '/juegos/pokemon/');
    await expect(page.getByRole('link', { name: /Treinta/ })).toHaveCount(0);
    await expect(page.getByRole('link', { name: /30\.º Aniversario/ })).toContainText(
      '16 sept 2026',
    );
  });

  test('AC4 rejects an invalid date and an empty region', async ({ page }) => {
    await open(page, POKEMON_30);
    await page.getByRole('button', { name: 'Editar expansión' }).click();
    await dialog(page).getByRole('button', { name: 'Añadir fecha' }).click();
    await dialog(page).getByRole('button', { name: 'Guardar' }).click();
    await expect(dialog(page).getByText('Escribe una fecha válida.')).toBeVisible();
    await expect(dialog(page).getByText('Este campo es obligatorio.')).toBeVisible();
    const saved = JSON.parse((await stored(page, LIBRARY_KEY)) ?? '{}').data;
    expect(saved.expansionEdits).toEqual({});
  });

  test('AC5 uploads the logo of an expansion and keeps it', async ({ page }) => {
    await seed(page, {
      [LIBRARY_KEY]: { ...LIBRARY, games: [ownGame], expansions: [ownExpansion('uno', 'Uno')] },
    });
    await open(page, '/juegos/mio/uno/');
    await page.getByRole('button', { name: 'Editar expansión' }).click();
    await dialog(page)
      .locator('input[type="file"]')
      .setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: PNG });
    await expect(
      dialog(page).getByText('Imagen subida: solo se guarda en este navegador.'),
    ).toBeVisible();
    await dialog(page).getByRole('button', { name: 'Guardar' }).click();
    const logo = page.locator('main img').first();
    await expect(logo).toHaveAttribute('src', /^data:image\/webp;base64,/);
    await page.reload();
    await expect(logo).toHaveAttribute('src', /^data:image\/webp;base64,/);
  });

  test('AC8 deletes an own expansion with its data', async ({ page }) => {
    await seed(page, {
      [LIBRARY_KEY]: { ...LIBRARY, games: [ownGame], expansions: [ownExpansion('uno', 'Uno')] },
      [expansionKey('uno')]: EMPTY_DATA,
    });
    await open(page, '/juegos/mio/uno/');
    await page.getByRole('button', { name: 'Borrar expansión' }).click();
    await expect(dialog(page)).toContainText('«Uno»');
    await dialog(page).getByRole('button', { name: 'Borrar', exact: true }).click();
    await expect(page).toHaveURL(/\/juegos\/mio\/?$/);
    await expect(page.getByText('Este juego todavía no tiene expansiones.')).toBeVisible();
    expect(await stored(page, expansionKey('uno'))).toBeNull();
  });

  test('AC8b keeps the address of a renamed own expansion', async ({ page }) => {
    await seed(page, {
      [LIBRARY_KEY]: { ...LIBRARY, games: [ownGame], expansions: [ownExpansion('uno', 'Uno')] },
    });
    await open(page, '/juegos/mio/uno/');
    await page.getByRole('button', { name: 'Editar expansión' }).click();
    await dialog(page).getByRole('textbox', { name: 'Nombre' }).fill('Otro nombre');
    await dialog(page).getByRole('button', { name: 'Guardar' }).click();
    await expect(heading(page)).toHaveText('Otro nombre');
    await expect(page).toHaveURL(/\/juegos\/mio\/uno\/?$/);
    await open(page, '/juegos/mio/uno/');
    await expect(heading(page)).toHaveText('Otro nombre');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  });

  test('AC9 moves an own expansion from an unknown game', async ({ page }) => {
    await seed(page, {
      [LIBRARY_KEY]: {
        ...LIBRARY,
        games: [ownGame],
        expansions: [ownExpansion('perdida', 'Perdida', 'desconocido')],
      },
    });
    await open(page, '/juegos/pokemon/perdida/');
    await page.getByRole('button', { name: 'Editar expansión' }).click();
    await dialog(page).getByRole('combobox', { name: 'Juego' }).selectOption('mio');
    await dialog(page).getByRole('button', { name: 'Guardar' }).click();
    await expect(page).toHaveURL(/\/juegos\/mio\/perdida\/?$/);
    await page.reload();
    await expect(heading(page)).toHaveText('Perdida');
    await open(page, '/juegos/mio/');
    await expect(page.getByRole('link', { name: /Perdida/ })).toBeVisible();
    await open(page, '/juegos/pokemon/');
    await expect(page.getByRole('link', { name: /Perdida/ })).toHaveCount(0);
  });
});

test('a form is downloaded before it is asked for and opens clean every time', async ({ page }) => {
  await open(page, '/');
  await page.route('**/*.js', (route) => route.abort());
  const opener = page.getByRole('button', { name: 'Nuevo juego' });
  const dialog = page.getByRole('dialog', { name: 'Nuevo juego' });
  await opener.click();
  await dialog.getByLabel('Nombre').fill('Lorcana');
  await dialog.getByRole('button', { name: 'Cancelar' }).click();
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
  await opener.click();
  await expect(dialog.getByLabel('Nombre')).toHaveValue('');
});

test('a form that cannot be downloaded says so every time it is asked for', async ({
  page,
  errors,
}) => {
  await page.route('**/*.js', async (route) => {
    const response = await route.fetch();
    const isForm = /\[\[.app-game-form.\]\]/.test(await response.text());
    await (isForm ? route.abort() : route.fulfill({ response }));
  });
  await open(page, '/');
  const opener = page.getByRole('button', { name: 'Nuevo juego' });
  const dialog = page.getByRole('dialog', { name: 'No se ha podido cargar el formulario' });
  for (const attempt of [1, 2]) {
    await opener.click();
    await expect(dialog, `attempt ${attempt}`).toContainText(
      'Recarga la página para volver a intentarlo.',
    );
    await dialog.getByRole('button', { name: 'Cerrar' }).click();
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  }
  expect(errors.splice(0)).toEqual(['Failed to load resource: net::ERR_FAILED']);
});
