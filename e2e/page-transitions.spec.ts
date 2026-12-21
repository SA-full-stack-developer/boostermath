import { Page, expect, test } from '@playwright/test';
import { openGamePage } from './support/home';

declare global {
  interface Window {
    lateForm?: boolean;
    transitions: Promise<number | 'skipped'>[];
    painted: string[];
  }
}

const PIXEL = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');

test.beforeEach(({ page }) =>
  page.route(
    (url) => url.hostname !== 'localhost',
    (route) => route.fulfill({ contentType: 'image/gif', body: PIXEL }),
  ),
);

const record = (page: Page) =>
  page.addInitScript(() => {
    window.transitions = [];
    const start = document.startViewTransition.bind(document);
    document.startViewTransition = (update) => {
      const transition = start(update);
      window.transitions.push(
        transition.ready.then(
          () =>
            document
              .getAnimations()
              .filter(({ effect }) =>
                (effect as KeyframeEffect).pseudoElement?.startsWith('::view-transition'),
              ).length,
          () => 'skipped' as const,
        ),
      );
      return transition;
    };
  });
const transitions = (page: Page) => page.evaluate(() => Promise.all(window.transitions));
const heading = (page: Page) => page.getByRole('heading', { level: 1 });
const open = async (page: Page, path: string) => {
  await page.goto(path);
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  await page.waitForLoadState('networkidle');
};
const openGame = async (page: Page) => {
  await openGamePage(page, 'Pokémon');
  await expect(heading(page)).toHaveText('Pokémon');
};

test('fades between pages, but not on the first load', async ({ page }) => {
  await record(page);
  await open(page, '/');
  expect(await transitions(page)).toEqual([]);
  await openGame(page);
  const [animations, ...others] = await transitions(page);
  expect(animations).toBeGreaterThan(0);
  expect(others).toEqual([]);
});

test('does not animate with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await record(page);
  await open(page, '/');
  await openGame(page);
  expect(await transitions(page)).toEqual([0]);
});

test('does not animate when retrying the same page', async ({ page }) => {
  await record(page);
  await page.route('**/data/gem-pack.json', (route) => route.abort());
  await open(page, '/nope');
  await page.unroute('**/data/gem-pack.json');
  const retry = page.getByRole('button', { name: 'Reintentar' });
  await retry.click();
  await expect(retry).toHaveCount(0);
  await expect.poll(() => transitions(page)).toEqual(['skipped']);
});

test('navigates in a browser without view transitions', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() =>
    Object.defineProperty(document, 'startViewTransition', { value: undefined }),
  );
  await open(page, '/');
  await openGame(page);
  expect(errors).toEqual([]);
});

test('restores the scroll when going back', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 300 });
  await record(page);
  await open(page, '/juegos/pokemon/');
  const links = page.getByRole('main').getByRole('listitem').getByRole('link');
  await links.last().scrollIntoViewIfNeeded();
  const position = await page.evaluate(() => scrollY);
  expect(position).toBeGreaterThan(0);
  await links.last().click();
  await page.getByRole('button', { name: 'Abrir el sobre' }).press('Enter');
  await expect(page.getByRole('link', { name: 'Todas las expansiones de Pokémon' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await page.goBack();
  await expect(heading(page)).toHaveText('Pokémon');
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(position);
  const animated = (await transitions(page)).map((animations) => Number(animations) > 0);
  expect(animated).toEqual([true, true]);
});

const LIBRARY = {
  games: [
    { id: 'mio', name: 'Mi juego', icon: '', image: '' },
    { id: 'otro', name: 'Otro juego', icon: '', image: '' },
  ],
  gameEdits: {},
  hiddenGames: [],
  expansions: [
    {
      id: 'uno',
      gameId: 'mio',
      name: 'Uno',
      query: 'Uno',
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

const watchFrames = (page: Page) =>
  page.evaluate(() => {
    window.painted = [];
    const probe = document.body.appendChild(document.createElement('div'));
    new ResizeObserver(() =>
      window.painted.push(document.querySelector('h1')?.textContent?.trim() ?? ''),
    ).observe(probe);
    const frame = () => {
      probe.style.height = probe.style.height === '1px' ? '2px' : '1px';
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  });
const confirm = async (page: Page, action: string, button: string) => {
  await page.getByRole('button', { name: action }).click();
  await watchFrames(page);
  await page.getByRole('dialog').getByRole('button', { name: button, exact: true }).click();
};

for (const { title, path, act, url, arrival } of [
  {
    title: 'deleting a game',
    url: '/',
    path: '/juegos/mio/',
    act: (page: Page) => confirm(page, 'Borrar juego', 'Borrar'),
    arrival: 'BoosterMath',
  },
  {
    title: 'hiding a game',
    url: '/',
    path: '/juegos/pokemon/',
    act: (page: Page) => confirm(page, 'Ocultar juego', 'Ocultar'),
    arrival: 'BoosterMath',
  },
  {
    title: 'deleting an expansion',
    url: '/juegos/mio',
    path: '/juegos/mio/uno/',
    act: (page: Page) => confirm(page, 'Borrar expansión', 'Borrar'),
    arrival: 'Mi juego',
  },
  {
    title: 'moving an expansion',
    url: '/juegos/otro/uno',
    path: '/juegos/mio/uno/',
    act: async (page: Page) => {
      await page.getByRole('button', { name: 'Editar expansión' }).click();
      const dialog = page.getByRole('dialog');
      await dialog.getByRole('combobox', { name: 'Juego' }).selectOption('otro');
      await watchFrames(page);
      await dialog.getByRole('button', { name: 'Guardar' }).click();
    },
    arrival: 'Uno',
  },
]) {
  test(`never shows the unavailable page when ${title}`, async ({ page }) => {
    await page.addInitScript((data) => {
      localStorage.setItem('boostermath.v2.library', JSON.stringify({ v: 1, data }));
    }, LIBRARY);
    await record(page);
    await open(page, path);
    await act(page);
    await expect(page).toHaveURL(url);
    const [animations, ...others] = await transitions(page);
    expect(animations).toBeGreaterThan(0);
    expect(others).toEqual([]);
    await expect.poll(() => page.evaluate(() => window.painted.at(-1))).toBe(arrival);
    expect(await page.evaluate(() => window.painted)).not.toContain(
      'Ahora no se puede mostrar esta página',
    );
  });
}

test('says that an unknown expansion cannot be shown', async ({ page }) => {
  await page.route('**/data/gem-pack.json', (route) => route.abort());
  await page.goto('/juegos/pokemon/nope');
  await expect(heading(page)).toHaveText('Ahora no se puede mostrar esta página');
});

test('does not keep a deleted game on screen when leaving fails', async ({ page }) => {
  await page.addInitScript((data) => {
    localStorage.setItem('boostermath.v2.library', JSON.stringify({ v: 1, data }));
  }, LIBRARY);
  await open(page, '/juegos/mio/');
  await page.route('**/*.js', (route) => route.abort());
  await page.getByRole('button', { name: 'Borrar juego' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Borrar', exact: true }).click();
  await expect(heading(page)).toHaveText('Ahora no se puede mostrar esta página');
  await expect(page.getByRole('main')).toHaveJSProperty('inert', false);
});

const PRODUCT = {
  name: 'Caja propia',
  packs: 10,
  pvp: null,
  extras: [],
  origin: '',
  language: 'ES',
  date: '',
  image: '',
};
const EXPANSION_KEY = 'boostermath.v2.expansion.uno';

const seedWithProduct = (page: Page) =>
  page.addInitScript(
    ({ library, product, key }) => {
      const data = {
        seedRevision: 1,
        seedKeys: [],
        findings: [],
        products: { 'uno/own-caja-propia': { own: product } },
        rates: {},
      };
      localStorage.setItem('boostermath.v2.library', JSON.stringify({ v: 1, data: library }));
      localStorage.setItem(key, JSON.stringify({ v: 1, data }));
    },
    { library: LIBRARY, product: PRODUCT, key: EXPANSION_KEY },
  );
const releases: (() => void)[] = [];
test.afterEach(async ({ page }) => {
  for (const release of releases.splice(0)) release();
  await page.unrouteAll({ behavior: 'ignoreErrors' });
});
const hold = async (page: Page, selector: string) => {
  let release: () => void = () => undefined;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  releases.push(release);
  await page.route('**/*.js', async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    if (!body.match(`\\[\\[.${selector}.\\]\\]`)) return route.fallback();
    await held;
    await route.fulfill({ response, body });
  });
  return release;
};
test('cannot be used while it keeps a deleted expansion', async ({ page }) => {
  await seedWithProduct(page);
  await open(page, '/juegos/mio/uno/');
  const add = page.getByRole('button', { name: 'Añadir producto' });
  const release = await hold(page, 'app-game-page');
  await page.getByRole('button', { name: 'Borrar expansión' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Borrar', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await add.click({ force: true });
  await add.focus();
  await expect(add).not.toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await page.evaluate((key) => localStorage.getItem(key), EXPANSION_KEY)).toBeNull();
  release();
  await expect(heading(page)).toHaveText('Mi juego');
  await expect(page.getByRole('main')).toHaveJSProperty('inert', false);
});

test('cannot be used while it keeps a deleted game', async ({ page }) => {
  await seedWithProduct(page);
  await open(page, '/juegos/mio/');
  const release = await hold(page, 'app-home-page');
  await page.getByRole('button', { name: 'Borrar juego' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Borrar', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.getByRole('button', { name: 'Nueva expansión' }).click({ force: true });
  await expect(page.getByRole('dialog')).toHaveCount(0);
  release();
  await expect(heading(page)).toHaveText('BoosterMath');
});

test('does not open a late form over a deleted expansion', async ({ page }) => {
  await seedWithProduct(page);
  await page.addInitScript(() => {
    new MutationObserver((records) => {
      const added = records.flatMap((record) => [...record.addedNodes]);
      window.lateForm ||= added.some((node) => node.nodeName === 'APP-PRODUCT-EDIT-FORM');
    }).observe(document, { childList: true, subtree: true });
  });
  const releaseForm = await hold(page, 'app-product-edit-form');
  await hold(page, 'app-game-page');
  await page.goto('/juegos/mio/uno/');
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  await page.getByRole('button', { name: 'Añadir producto' }).click();
  await page.getByRole('button', { name: 'Borrar expansión' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Borrar', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  releaseForm();
  await page.waitForFunction(() => window.lateForm);
  await expect(page.locator('app-product-edit-form')).toHaveCount(0);
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('stays usable while leaving an entry that still exists', async ({ page }) => {
  await seedWithProduct(page);
  await open(page, '/juegos/mio/uno/');
  const release = await hold(page, 'app-game-page');
  await page.getByRole('link', { name: 'Todas las expansiones de Mi juego' }).click();
  await expect(page.getByRole('main')).toHaveJSProperty('inert', false);
  await page.getByRole('button', { name: 'Añadir producto' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  release();
});
