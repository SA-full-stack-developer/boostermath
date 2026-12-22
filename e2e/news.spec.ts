import { Page, expect } from '@playwright/test';
import {
  breakStorage,
  button,
  dialog,
  heading,
  ownListTest,
  rows,
  seed,
  stored,
} from './support/own-list';
import {
  NARROW_WIDTHS,
  expectFits,
  expectNoTruncation,
  expectTapTarget,
  useWideFont,
} from './support/fit';
import { chooseLanguage, navLink } from './support/nav';

const KEY = 'boostermath.v2.news';
const FILE = '**/data/noticias.json';
const CATALOG = [
  { n: 'Pokeguardian', u: 'https://www.pokeguardian.com/' },
  { n: 'Stock TCG', u: 'https://stocktcg.net/noticias' },
];
const OWN = { name: 'Mi tienda', url: 'https://shop.test/' };
const NEW_TAB = '(se abre en una pestaña nueva)';

const test = ownListTest(FILE, CATALOG);

const open = async (page: Page, path = '/news') => {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
};
const row = (page: Page, name: string) => rows(page).filter({ hasText: name });
const urlField = (page: Page) => page.getByRole('textbox', { name: 'Enlace', exact: true });
const nameField = (page: Page) => page.getByRole('textbox', { name: 'Nombre (opcional)' });
const add = (page: Page) => page.getByRole('button', { name: 'Añadir', exact: true });
const save = (page: Page) => page.getByRole('button', { name: 'Guardar', exact: true });
const restore = (page: Page) => page.getByRole('button', { name: /^Restaurar webs ocultas/ });

test('AC1 AC11 AC12 AC19 reaches the news from the header and opens sites safely', async ({
  page,
}) => {
  await seed(page, KEY, { mine: [OWN] });
  await open(page, '/favorites');
  await (await navLink(page, 'Noticias')).click();
  await expect(page).toHaveURL(/\/news$/);
  await expect(heading(page)).toHaveText('Noticias');
  await expect(page).toHaveTitle('Noticias | BoosterMath');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.getByText('se guarda solo en este navegador')).toBeVisible();
  await expect(rows(page)).toHaveText([
    /Pokeguardian.*Catálogo/,
    /Stock TCG.*Catálogo/,
    /Mi tienda.*Propia/,
  ]);
  const link = page.getByRole('link', { name: `Pokeguardian ${NEW_TAB}`, exact: true });
  await expect(link).toHaveAttribute('href', 'https://www.pokeguardian.com/');
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(await navLink(page, 'Noticias')).toHaveAttribute('aria-current', 'page');
});

test('AC12 AC15 links to the normalized address and removes by the saved one', async ({ page }) => {
  await seed(page, KEY, { mine: [{ name: 'Rara', url: 'https:Rara.test' }] });
  await open(page);
  const link = page.getByRole('link', { name: `Rara ${NEW_TAB}`, exact: true });
  await expect(link).toHaveAttribute('href', 'https://rara.test/');
  await button(page, 'Quitar Rara').click();
  await dialog(page).getByRole('button', { name: 'Quitar', exact: true }).click();
  await expect(rows(page)).toHaveCount(2);
  expect((await stored(page, KEY)).mine).toEqual([]);
});

test('AC13 adds a site, names it by its domain and keeps it after reloading', async ({ page }) => {
  await open(page);
  await add(page).click();
  await urlField(page).fill('https://www.tienda.test/novedades');
  await save(page).click();
  await expect(row(page, 'tienda.test')).toContainText('Propia');
  await expect(dialog(page)).toHaveCount(0);
  await add(page).click();
  await expect(urlField(page)).toHaveValue('');
  await expect(urlField(page)).not.toHaveAttribute('aria-invalid', 'true');
  await urlField(page).fill('http://otra.test');
  await nameField(page).fill('Otra web');
  await save(page).click();
  await expect(rows(page)).toHaveCount(4);
  await page.reload();
  await expect(rows(page)).toHaveText([/Pokeguardian/, /Stock TCG/, /tienda\.test/, /Otra web/]);
});

test('AC14 explains why a link or a name is not added', async ({ page }) => {
  await open(page);
  await add(page).click();
  const invalid = 'Escribe un enlace completo que empiece por http:// o https://.';
  const attempts = [
    ['', 'Este campo es obligatorio.'],
    ['javascript:alert(1)', invalid],
    ['ftp://files.test/', invalid],
    ['tienda', invalid],
    ['https://STOCKTCG.net/noticias', 'Esa web ya está en la lista.'],
  ];
  for (const [url, message] of attempts) {
    await urlField(page).fill(url);
    await save(page).click();
    await expect(page.getByRole('main').getByText(message)).toBeVisible();
    await expect(urlField(page)).toHaveAttribute('aria-invalid', 'true');
    await expect(urlField(page)).toBeFocused();
  }
  await urlField(page).fill('https://nueva.test/');
  await nameField(page).fill('a'.repeat(121));
  await save(page).click();
  await expect(page.getByText('Máximo 120 caracteres.')).toBeVisible();
  await expect(rows(page)).toHaveCount(2);
  expect(await stored(page, KEY)).toBeUndefined();
});

test('AC15 removes an own site only after confirming', async ({ page }) => {
  await seed(page, KEY, { mine: [OWN] });
  await open(page);
  await button(page, 'Quitar Mi tienda').click();
  await expect(dialog(page)).toContainText('«Mi tienda»');
  await dialog(page).getByRole('button', { name: 'Cancelar' }).click();
  await expect(rows(page)).toHaveCount(3);
  await button(page, 'Quitar Mi tienda').click();
  await dialog(page).getByRole('button', { name: 'Quitar', exact: true }).click();
  await expect(rows(page)).toHaveCount(2);
  await expect(heading(page)).toBeFocused();
  await page.reload();
  await expect(rows(page)).toHaveCount(2);
});

test('AC15 hides a catalog site until it is restored', async ({ page }) => {
  await open(page);
  await expect(restore(page)).toHaveCount(0);
  await button(page, 'Ocultar Stock TCG').click();
  await dialog(page).getByRole('button', { name: 'Cancelar' }).click();
  await expect(rows(page)).toHaveCount(2);
  await button(page, 'Ocultar Stock TCG').click();
  await dialog(page).getByRole('button', { name: 'Ocultar', exact: true }).click();
  await expect(rows(page)).toHaveCount(1);
  await page.reload();
  await expect(rows(page)).toHaveCount(1);
  await expect(restore(page)).toHaveText('Restaurar webs ocultas (1)');
  await restore(page).click();
  await expect(rows(page)).toHaveCount(2);
  await expect(restore(page)).toHaveCount(0);
  await expect(heading(page)).toBeFocused();
  expect((await stored(page, KEY)).hidden).toEqual([]);
});

test('AC15 keeps apart an own site and a restored catalog site with the same link', async ({
  page,
}) => {
  await seed(page, KEY, {
    mine: [{ name: 'Mi copia', url: CATALOG[1].u }],
    hidden: [CATALOG[1].u],
  });
  await open(page);
  await restore(page).click();
  await expect(rows(page)).toHaveText([
    /Pokeguardian.*Catálogo/,
    /Stock TCG.*Catálogo/,
    /Mi copia.*Propia/,
  ]);
  await button(page, 'Quitar Mi copia').click();
  await dialog(page).getByRole('button', { name: 'Quitar', exact: true }).click();
  await expect(rows(page)).toHaveText([/Pokeguardian/, /Stock TCG/]);
});

test('AC17 follows the language without reloading and keeps the names', async ({ page }) => {
  await seed(page, KEY, { mine: [OWN], hidden: [CATALOG[0].u] });
  await open(page);
  await chooseLanguage(page, 'en');
  await expect(heading(page)).toHaveText('News');
  await expect(page).toHaveTitle('News | BoosterMath');
  await expect(rows(page)).toHaveText([/Stock TCG.*Catalogue/, /Mi tienda.*Yours/]);
  await expect(
    page.getByRole('link', { name: 'Mi tienda (opens in a new tab)', exact: true }),
  ).toBeVisible();
  await expect(button(page, 'Hide Stock TCG')).toBeVisible();
  await expect(button(page, 'Remove Mi tienda')).toBeVisible();
  await expect(button(page, 'Restore hidden sites (1)')).toBeVisible();
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByText('This field is required.')).toBeVisible();
});

test('AC18 keeps the own sites and retries when the catalog sites fail', async ({ page }) => {
  let isBroken = true;
  await page.route(FILE, (route) =>
    isBroken ? route.fulfill({ status: 500 }) : route.fulfill({ json: CATALOG }),
  );
  await seed(page, KEY, { mine: [OWN] });
  await open(page);
  await expect(page.getByText('No se han podido cargar las webs del catálogo.')).toBeVisible();
  await expect(rows(page)).toHaveText([/Mi tienda/]);
  isBroken = false;
  await page.getByRole('main').getByRole('button', { name: 'Reintentar' }).click();
  await expect(rows(page)).toHaveCount(3);
  await expect(page.getByText('No se han podido cargar las webs del catálogo.')).toHaveCount(0);
  await expect(heading(page)).toBeFocused();
});

test('says that the list is empty and still lets a site be added', async ({ page }) => {
  await page.route(FILE, (route) => route.fulfill({ json: [] }));
  await open(page);
  await expect(page.getByText('No hay ninguna web en la lista.')).toBeVisible();
  await add(page).click();
  await urlField(page).fill('https://tienda.test/');
  await save(page).click();
  await expect(rows(page)).toHaveCount(1);
  await expect(page.getByText('No hay ninguna web en la lista.')).toHaveCount(0);
});

test('says that it could not save and keeps what is written', async ({ page }) => {
  await open(page);
  await breakStorage(page);
  await button(page, 'Ocultar Stock TCG').click();
  await dialog(page).getByRole('button', { name: 'Ocultar', exact: true }).click();
  await expect(page.getByText('No se ha podido guardar.')).toBeVisible();
  await add(page).click();
  await urlField(page).fill('https://tienda.test/');
  await save(page).click();
  await expect(urlField(page)).toHaveValue('https://tienda.test/');
  await expect(page.getByText('No se ha podido guardar.')).toHaveCount(2);
  await expect(rows(page)).toHaveCount(2);
});

test('5b-1 puts the form in a window and not in the page', async ({ page }) => {
  await open(page);
  await expect(page.getByRole('textbox')).toHaveCount(0);
  await expect(dialog(page)).toHaveCount(0);
  await expect(add(page)).toBeVisible();
  await add(page).click();
  await expect(dialog(page)).toBeVisible();
  await expect(urlField(page)).toBeVisible();
  await expect(nameField(page)).toBeVisible();
});

const CLOSERS = {
  cancel: async (page: Page) => button(page, 'Cancelar').click(),
  close: async (page: Page) => button(page, 'Cerrar').click(),
  escape: async (page: Page) => page.keyboard.press('Escape'),
  save: async (page: Page) => {
    await urlField(page).fill('https://foco.test/');
    await save(page).click();
  },
};

for (const [name, close] of Object.entries(CLOSERS)) {
  test(`5b-3 gives the focus back to Add after ${name} with the mouse`, async ({ page }) => {
    await open(page);
    await add(page).click();
    await expect(urlField(page)).toBeFocused();
    await close(page);
    await expect(dialog(page)).toHaveCount(0);
    await expect(add(page)).toBeFocused();
  });

  test(`5b-3 gives the focus back to Add after ${name} with the keyboard`, async ({ page }) => {
    await open(page);
    await add(page).focus();
    await page.keyboard.press('Enter');
    await expect(urlField(page)).toBeFocused();
    if (name === 'save') {
      await page.keyboard.type('https://foco.test/');
      await page.keyboard.press('Enter');
    } else await close(page);
    await expect(dialog(page)).toHaveCount(0);
    await expect(add(page)).toBeFocused();
  });
}

test('5b-5 marks the new site as its own and keeps it after reloading', async ({ page }) => {
  await open(page);
  await add(page).click();
  await urlField(page).fill('https://nueva.test/');
  await nameField(page).fill('Nueva');
  await save(page).click();
  await expect(row(page, 'Nueva')).toContainText('Propia');
  await page.reload();
  await expect(row(page, 'Nueva')).toContainText('Propia');
});

test('5b-6 5b-8 draws each row with its initial, link, origin and a 44 px button', async ({
  page,
}) => {
  await seed(page, KEY, { mine: [OWN] });
  await open(page);
  await expect(rows(page)).toHaveText([
    /^P\s*Pokeguardian.*Catálogo/,
    /^S\s*Stock TCG.*Catálogo/,
    /^M\s*Mi tienda.*Propia/,
  ]);
  for (const name of ['Pokeguardian', 'Stock TCG', 'Mi tienda']) {
    await expect(row(page, name).getByRole('link')).toHaveCount(1);
    await expect(row(page, name).getByRole('button')).toHaveCount(1);
  }
  await expectTapTarget(rows(page).getByRole('button'));
  await expect(button(page, 'Ocultar Pokeguardian')).toBeVisible();
  await expect(button(page, 'Quitar Mi tienda')).toBeVisible();
});

test('5b-7 keeps the new-tab notice in the name of the link and out of sight', async ({ page }) => {
  await open(page);
  await expect(page.getByText(NEW_TAB)).toHaveCount(0);
  const link = page.getByRole('link', { name: `Stock TCG ${NEW_TAB}`, exact: true });
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(link).toHaveText(/^Stock TCG/);
});

test('5b-1 5b-3 offers Add with an empty list and sends the focus to the title after saving', async ({
  page,
}) => {
  await page.route(FILE, (route) => route.fulfill({ json: [] }));
  await open(page);
  await expect(add(page)).toBeVisible();
  const empty = button(page, 'Añadir una web');
  await empty.click();
  await button(page, 'Cancelar').click();
  await expect(empty).toBeFocused();
  await empty.click();
  await urlField(page).fill('https://tienda.test/');
  await save(page).click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(heading(page)).toBeFocused();
});

test('5b-15 shows the list and the window in English', async ({ page }) => {
  await seed(page, KEY, { mine: [OWN] });
  await open(page);
  await chooseLanguage(page, 'en');
  await expect(page.getByRole('heading', { level: 2, name: 'Sites' })).toBeVisible();
  await expect(row(page, 'Mi tienda')).toContainText('Yours');
  await expect(button(page, 'Hide Pokeguardian')).toBeVisible();
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(dialog(page).getByRole('group', { name: 'Site', exact: true })).toBeVisible();
  await expect(dialog(page).getByRole('button', { name: 'Save', exact: true })).toBeVisible();
});

for (const width of NARROW_WIDTHS) {
  for (const language of ['es', 'en'] as const) {
    test(`5b-14 fits a long site name at ${width} px with a wide font in ${language}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 740 });
      await seed(page, KEY, {
        mine: [
          { name: 'Una tienda con un nombre larguísimo de verdad 1234', url: OWN.url },
          { name: 'Tiendalargaquenotienenigunespacioenabsoluto', url: 'https://one.test/' },
        ],
      });
      await open(page);
      if (language === 'en') await chooseLanguage(page, 'en');
      await useWideFont(page);
      await expectFits(page, width, [page.getByRole('main')]);
      await expectNoTruncation(page.getByRole('main'));
      await expectTapTarget(rows(page).getByRole('button'));
      await page
        .getByRole('button', { name: language === 'es' ? 'Añadir' : 'Add', exact: true })
        .click();
      await expectFits(page, width, [dialog(page).locator('legend, label > span, button')]);
    });
  }
}
