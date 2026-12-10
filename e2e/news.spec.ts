import { Page, expect, test as base } from '@playwright/test';

const KEY = 'boostermath.v2.news';
const FILE = '**/data/noticias.json';
const CATALOG = [
  { n: 'Pokeguardian', u: 'https://www.pokeguardian.com/' },
  { n: 'Stock TCG', u: 'https://stocktcg.net/noticias' },
];
const OWN = { name: 'Mi tienda', url: 'https://shop.test/' };
const NEW_TAB = '(se abre en una pestaña nueva)';

const test = base.extend<{ errors: string[] }>({
  errors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.route(FILE, (route) => route.fulfill({ json: CATALOG }));
      await use(errors);
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

const open = async (page: Page, path = '/news') => {
  await page.goto(path);
  await page.waitForLoadState('networkidle');
};
const seed = (page: Page, data: { mine?: (typeof OWN)[]; hidden?: string[] }) =>
  page.addInitScript(
    ([key, value]) => {
      if (!localStorage.length)
        localStorage.setItem(key as string, JSON.stringify({ v: 1, data: value }));
    },
    [KEY, { mine: [], hidden: [], ...data }],
  );
const stored = async (page: Page) =>
  JSON.parse((await page.evaluate((key) => localStorage.getItem(key), KEY)) ?? '{}').data;
const rows = (page: Page) => page.getByRole('main').getByRole('listitem');
const row = (page: Page, name: string) => rows(page).filter({ hasText: name });
const heading = (page: Page) => page.getByRole('heading', { level: 1 });
const dialog = (page: Page) => page.getByRole('dialog');
const urlField = (page: Page) => page.getByRole('textbox', { name: 'Enlace', exact: true });
const nameField = (page: Page) => page.getByRole('textbox', { name: 'Nombre (opcional)' });
const add = (page: Page) => page.getByRole('button', { name: 'Añadir', exact: true });
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const restore = (page: Page) => page.getByRole('button', { name: /^Restaurar webs ocultas/ });

test('AC1 AC11 AC12 AC19 reaches the news from the header and opens sites safely', async ({
  page,
}) => {
  await seed(page, { mine: [OWN] });
  await open(page, '/favorites');
  const header = page.getByRole('banner').getByRole('link', { name: 'Noticias' });
  await header.click();
  await expect(page).toHaveURL(/\/news$/);
  await expect(header).toHaveAttribute('aria-current', 'page');
  await expect(heading(page)).toHaveText('Noticias');
  await expect(page).toHaveTitle('Noticias | BoosterMath');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.getByText('se guarda solo en este navegador')).toBeVisible();
  await expect(rows(page)).toHaveText([
    /Pokeguardian.*Catálogo/,
    /Stock TCG.*Catálogo/,
    /Mi tienda.*Tuya/,
  ]);
  const link = page.getByRole('link', { name: `Pokeguardian ${NEW_TAB}`, exact: true });
  await expect(link).toHaveAttribute('href', 'https://www.pokeguardian.com/');
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
});

test('AC12 AC15 links to the normalized address and removes by the saved one', async ({ page }) => {
  await seed(page, { mine: [{ name: 'Rara', url: 'https:Rara.test' }] });
  await open(page);
  const link = page.getByRole('link', { name: `Rara ${NEW_TAB}`, exact: true });
  await expect(link).toHaveAttribute('href', 'https://rara.test/');
  await button(page, 'Quitar Rara').click();
  await dialog(page).getByRole('button', { name: 'Quitar', exact: true }).click();
  await expect(rows(page)).toHaveCount(2);
  expect((await stored(page)).mine).toEqual([]);
});

test('AC13 adds a site, names it by its domain and keeps it after reloading', async ({ page }) => {
  await open(page);
  await urlField(page).fill('https://www.tienda.test/novedades');
  await add(page).click();
  await expect(row(page, 'tienda.test')).toContainText('Tuya');
  await expect(urlField(page)).toHaveValue('');
  await expect(urlField(page)).not.toHaveAttribute('aria-invalid', 'true');
  await urlField(page).fill('http://otra.test');
  await nameField(page).fill('Otra web');
  await add(page).click();
  await expect(rows(page)).toHaveCount(4);
  await page.reload();
  await expect(rows(page)).toHaveText([/Pokeguardian/, /Stock TCG/, /tienda\.test/, /Otra web/]);
});

test('AC14 explains why a link or a name is not added', async ({ page }) => {
  await open(page);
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
    await add(page).click();
    await expect(page.getByRole('main').getByText(message)).toBeVisible();
    await expect(urlField(page)).toHaveAttribute('aria-invalid', 'true');
  }
  await urlField(page).fill('https://nueva.test/');
  await nameField(page).fill('a'.repeat(121));
  await add(page).click();
  await expect(page.getByText('Máximo 120 caracteres.')).toBeVisible();
  await expect(rows(page)).toHaveCount(2);
  expect(await stored(page)).toBeUndefined();
});

test('AC15 removes an own site only after confirming', async ({ page }) => {
  await seed(page, { mine: [OWN] });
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
  expect((await stored(page)).hidden).toEqual([]);
});

test('AC15 keeps apart an own site and a restored catalog site with the same link', async ({
  page,
}) => {
  await seed(page, {
    mine: [{ name: 'Mi copia', url: CATALOG[1].u }],
    hidden: [CATALOG[1].u],
  });
  await open(page);
  await restore(page).click();
  await expect(rows(page)).toHaveText([
    /Pokeguardian.*Catálogo/,
    /Stock TCG.*Catálogo/,
    /Mi copia.*Tuya/,
  ]);
  await button(page, 'Quitar Mi copia').click();
  await dialog(page).getByRole('button', { name: 'Quitar', exact: true }).click();
  await expect(rows(page)).toHaveText([/Pokeguardian/, /Stock TCG/]);
});

test('AC17 follows the language without reloading and keeps the names', async ({ page }) => {
  await seed(page, { mine: [OWN], hidden: [CATALOG[0].u] });
  await open(page);
  await page.locator('button[lang="en"]').click();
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
  await expect(page.getByText('This field is required.')).toBeVisible();
});

test('AC18 keeps the own sites and retries when the catalog sites fail', async ({ page }) => {
  let isBroken = true;
  await page.route(FILE, (route) =>
    isBroken ? route.fulfill({ status: 500 }) : route.fulfill({ json: CATALOG }),
  );
  await seed(page, { mine: [OWN] });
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
  await urlField(page).fill('https://tienda.test/');
  await add(page).click();
  await expect(rows(page)).toHaveCount(1);
  await expect(page.getByText('No hay ninguna web en la lista.')).toHaveCount(0);
});

test('says that it could not save and keeps what is written', async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError');
    };
  });
  await urlField(page).fill('https://tienda.test/');
  await add(page).click();
  await expect(page.getByText('No se ha podido guardar.')).toBeVisible();
  await expect(urlField(page)).toHaveValue('https://tienda.test/');
  await button(page, 'Ocultar Stock TCG').click();
  await dialog(page).getByRole('button', { name: 'Ocultar', exact: true }).click();
  await expect(page.getByText('No se ha podido guardar.')).toHaveCount(2);
  await expect(rows(page)).toHaveCount(2);
});
