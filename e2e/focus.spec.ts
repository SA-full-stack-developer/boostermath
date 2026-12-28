import { Locator, Page, expect } from '@playwright/test';
import {
  CATALOG_PAGE,
  ETB,
  FINDING,
  LIBRARY_KEY,
  SEED,
  expansionKey,
  open,
  openSeeded,
  test,
} from './support/backup';
import { button, dialog, heading } from './support/own-list';
import { mainNav, navLink, morePanel } from './support/nav';
import { chosenGame } from './support/home';
import { cardDialog } from './support/card';

const LIBRARY = {
  ...SEED[LIBRARY_KEY],
  expansions: [
    {
      id: 'propia',
      gameId: 'mio',
      name: 'Propia',
      query: 'propia',
      series: '',
      logo: '',
      releases: [],
      ideal: 6,
      max: 7.5,
      rates: {},
    },
  ],
  expansionEdits: {},
};
const EXPANSION = {
  seedRevision: 1,
  seedKeys: [],
  findings: [],
  products: {},
  rates: {},
};

const press = async (page: Page, target: Locator, key = 'Enter') => {
  await target.focus();
  await page.keyboard.press(key);
};
const confirm = async (page: Page, opener: Locator, name: string) => {
  await press(page, opener);
  await press(page, dialog(page).getByRole('button', { name, exact: true }));
  await expect(dialog(page)).toHaveCount(0);
};
const create = async (page: Page, opener: string, name: string) => {
  await press(page, button(page, opener));
  await expect(dialog(page).getByRole('textbox', { name: 'Nombre' })).toBeFocused();
  await page.keyboard.type(name);
  await page.keyboard.press('Enter');
  await expect(dialog(page)).toHaveCount(0);
};
const expectKept = async (page: Page, gone: Locator) => {
  await expect(gone).toHaveCount(0);
  await expect(heading(page)).toBeFocused();
};

test('AC1 leaves the focus on the new page after creating a game and an expansion', async ({
  page,
}) => {
  await open(page, '/');
  await create(page, 'Nuevo juego', 'Lorcana');
  await expect(chosenGame(page)).toContainText('Lorcana');
  await expect(button(page, 'Nuevo juego')).toBeFocused();
  await create(page, 'Nueva expansión', 'Primer capítulo');
  await expect(heading(page)).toHaveText('Primer capítulo');
  await expect(heading(page)).toBeFocused();
});

test('AC2 leaves the focus on the title after deleting an own expansion and game', async ({
  page,
}) => {
  await openSeeded(page, '/juegos/mio/propia/', { [LIBRARY_KEY]: LIBRARY });
  await confirm(page, button(page, 'Borrar expansión'), 'Borrar');
  await expect(page).toHaveURL('/');
  await expect(chosenGame(page)).toContainText('Mi juego');
  await expect(heading(page)).toBeFocused();
  await confirm(page, button(page, 'Borrar juego'), 'Borrar');
  await expect(page).toHaveURL((url) => url.pathname === '/');
  await expect(heading(page)).toHaveText('BoosterMath');
  await expect(heading(page)).toBeFocused();
});

const closings = [
  { name: 'the expansion form', path: '/?juego=pokemon', opener: 'Nueva expansión' },
  { name: 'the product form', path: CATALOG_PAGE, opener: 'Añadir producto' },
];

for (const { name, path, opener } of closings) {
  test(`AC3 gives the focus back when ${name} closes`, async ({ page }) => {
    await open(page, path);
    const source = button(page, opener);
    await press(page, source);
    await expect(dialog(page)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toHaveCount(0);
    await expect(source).toBeFocused();
    await page.keyboard.press('Enter');
    await press(page, button(page, 'Cancelar'));
    await expect(dialog(page)).toHaveCount(0);
    await expect(source).toBeFocused();
  });
}

test('AC3 gives the focus back to More when the tools panel closes', async ({ page }) => {
  await open(page, '/');
  const more = mainNav(page).getByRole('button', { name: 'Más' });
  for (const close of ['Escape', 'Cerrar']) {
    await press(page, more);
    await press(page, morePanel(page).getByRole('button', { name: 'Herramientas' }));
    await expect(dialog(page)).toBeVisible();
    if (close === 'Escape') await page.keyboard.press('Escape');
    else await press(page, button(page, close));
    await expect(dialog(page)).toHaveCount(0);
    await expect(more).toBeFocused();
  }
});

test('AC3 gives the focus back when a confirmation closes with Escape', async ({ page }) => {
  await openSeeded(page, '/?juego=mio', { [LIBRARY_KEY]: LIBRARY });
  const source = button(page, 'Borrar juego');
  await press(page, source);
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toHaveCount(0);
  await expect(source).toBeFocused();
});

test('AC1 keeps the focus after showing the hidden games', async ({ page }) => {
  await openSeeded(page, '/', { [LIBRARY_KEY]: { ...LIBRARY, hiddenGames: ['pokemon'] } });
  const show = button(page, 'Mostrar juegos ocultos (1)');
  await press(page, show);
  await expectKept(page, show);
});

test('AC1 keeps the focus after restoring an expansion', async ({ page }) => {
  await openSeeded(page, CATALOG_PAGE, {
    [LIBRARY_KEY]: { ...LIBRARY, expansionEdits: { '30-aniversario': { name: 'Treinta' } } },
  });
  const restore = button(page, 'Restaurar');
  await confirm(page, restore, 'Restaurar');
  await expectKept(page, restore);
});

test('AC1 keeps the focus after restoring a product', async ({ page }) => {
  await openSeeded(page, CATALOG_PAGE, {
    [expansionKey('30-aniversario')]: {
      ...EXPANSION,
      products: { [FINDING.productId]: { edits: { name: 'ETB grande' } } },
    },
  });
  const product = page.getByRole('listitem').filter({ hasText: 'ETB grande' });
  await press(page, product.getByRole('button', { name: /^Ver el reverso de / }));
  const restore = button(page, 'Restaurar producto ETB grande');
  await confirm(page, restore, 'Restaurar');
  await expectKept(page, restore);
});

test('AC1 keeps the focus after deleting a finding', async ({ page }) => {
  await openSeeded(page, CATALOG_PAGE, {
    [expansionKey('30-aniversario')]: { ...EXPANSION, findings: [FINDING] },
  });
  const product = page.getByRole('listitem').filter({ hasText: ETB });
  await press(page, product.getByRole('button', { name: /^Ver el reverso de / }));
  await press(page, product.getByRole('button', { name: /^Hallazgos · \d+ de / }));
  const remove = button(page, 'Borrar hallazgo Tienda');
  const sure = page.getByRole('dialog', { name: 'Borrar hallazgo', exact: true });
  await press(page, remove);
  await press(page, sure.getByRole('button', { name: 'Borrar', exact: true }));
  await expect(sure).toHaveCount(0);
  await expect(remove).toHaveCount(0);
  await expect(cardDialog(page, ETB).locator(':focus')).toHaveCount(1);
});

test('AC4 moves the focus to the title on a link, not on the first load', async ({ page }) => {
  await open(page, '/');
  await expect(heading(page)).not.toBeFocused();
  await press(page, await navLink(page, 'Noticias'));
  await expect(page).toHaveURL(/\/news\/?$/);
  await expect(heading(page)).toBeFocused();
});

test('AC5 skips to the content with the first Tab, without leaving the page', async ({ page }) => {
  await open(page, CATALOG_PAGE);
  const skip = page.getByRole('link', { name: 'Saltar al contenido' });
  const width = async () => (await skip.boundingBox())?.width ?? 0;
  expect(await width()).toBeLessThanOrEqual(1);
  const url = page.url();
  await page.keyboard.press('Tab');
  await expect(skip).toBeFocused();
  expect(await width()).toBeGreaterThan(1);
  await page.keyboard.press('Enter');
  await expect(heading(page)).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('main').locator(':focus')).toBeVisible();
  await expect(page).toHaveURL(url);
});
