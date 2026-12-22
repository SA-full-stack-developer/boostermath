import { Page, expect, test as base } from '@playwright/test';
import { cardDialog, findingsButton, openFindings } from './support/card';

const PIXEL = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
const POKEMON_30 = '/juegos/pokemon/30-aniversario/';
const ETB = 'ETB 9 sobres';
const ETB_ID = '30-aniversario/etb-9-sobres';
const OTHER_ID = '30-aniversario/minilata-2-sobres';
const KEY = 'boostermath.v2.expansion.30-aniversario';
const DATA = { seedRevision: 1, seedKeys: [], products: {}, rates: {} };
const finding = (shop: string, price: number, change: Record<string, unknown> = {}) => ({
  productId: ETB_ID,
  shop,
  price,
  url: '',
  isAvailable: true,
  language: 'ES',
  notes: '',
  history: [],
  updatedAt: 1_700_000_000_000,
  ...change,
});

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
const seed = (page: Page, findings: unknown[]) =>
  page.addInitScript(
    ([key, data]) => {
      if (!localStorage.length) localStorage.setItem(key as string, JSON.stringify({ v: 1, data }));
    },
    [KEY, { ...DATA, findings }],
  );
const stored = async (page: Page) =>
  JSON.parse((await page.evaluate((name) => localStorage.getItem(name), KEY)) ?? '{}').data;
const dialog = (page: Page) => cardDialog(page, ETB);
const confirmDialog = (page: Page) =>
  page.getByRole('dialog', { name: 'Borrar hallazgo', exact: true });
const anyDialog = (page: Page) => page.getByRole('dialog');
const card = (page: Page) =>
  page
    .getByRole('listitem')
    .filter({ has: page.getByRole('heading', { level: 2, name: ETB, exact: true }) });
const price = (page: Page) =>
  card(page).getByRole('textbox', { name: `Precio en tienda (€) ${ETB}`, exact: true });
const rows = (page: Page) =>
  dialog(page)
    .getByRole('listitem')
    .filter({ has: page.getByRole('button', { name: /^Borrar hallazgo / }) });
const section = (page: Page, count: number) => findingsButton(page, ETB, count);
const openSection = async (page: Page, count: number) => {
  await openFindings(page, ETB, count);
  await expect(rows(page).first()).toBeVisible();
};

test('AC1 lists the available first and each group from the cheapest', async ({ page }) => {
  await seed(page, [
    finding('Tienda A', 30),
    finding('Tienda B', 20, { isAvailable: false }),
    finding('Tienda C', 25),
    finding('Tienda D', 10, { isAvailable: false }),
  ]);
  await open(page, POKEMON_30);
  await price(page).fill('25');
  await openSection(page, 4);
  await expect(rows(page)).toContainText(['Tienda C', 'Tienda A', 'Tienda D', 'Tienda B']);
  await expect(rows(page).first()).toContainText('25,00 €');
  const stamp = card(page).locator('app-status-tag').first();
  const verdict = ((await stamp.textContent()) ?? '').trim();
  expect(verdict).toMatch(/^(Compra|Aceptable|Caro)$/);
  await expect(rows(page).first().locator('app-status-tag')).toHaveText(verdict);
  await expect(page.getByRole('button', { name: /^Ver todos/ })).toHaveCount(0);
});

test('AC1 says there are none and offers to add one', async ({ page }) => {
  await open(page, POKEMON_30);
  await openFindings(page, ETB, 0);
  await expect(dialog(page).getByText('Este producto todavía no tiene hallazgos.')).toBeVisible();
  await expect(dialog(page).getByRole('button', { name: 'Añadir hallazgo' })).toBeVisible();
});

test('AC7 marks a finding as unavailable and moves it back without touching the rest', async ({
  page,
}) => {
  const other = { ...finding('Otra tienda', 15), productId: OTHER_ID };
  await seed(page, [
    other,
    finding('Tienda A', 30, { history: [{ price: 40, at: 5 }] }),
    finding('Tienda C', 25),
  ]);
  await open(page, POKEMON_30);
  await openSection(page, 2);
  await dialog(page).getByRole('button', { name: 'Marcar no disponible Tienda C' }).click();
  await expect(section(page, 2)).toBeVisible();
  await expect(rows(page)).toContainText(['Tienda A', 'Tienda C']);
  await expect(rows(page).nth(1)).toContainText('No disponible');
  const after = await stored(page);
  expect(after.findings).toHaveLength(3);
  expect(after.findings[2]).toEqual(finding('Tienda C', 25, { isAvailable: false }));
  expect(after.findings[1]).toEqual(finding('Tienda A', 30, { history: [{ price: 40, at: 5 }] }));
  expect(after.findings[0]).toEqual(other);
  await page.reload();
  await openSection(page, 2);
  await expect(rows(page).nth(1)).toContainText('No disponible');
  await dialog(page).getByRole('button', { name: 'Marcar disponible Tienda C' }).click();
  await expect(rows(page)).toContainText(['Tienda C', 'Tienda A']);
  const restored = await stored(page);
  expect(restored.findings[2]).toEqual(finding('Tienda C', 25, { updatedAt: expect.any(Number) }));
  expect(restored.findings[0]).toEqual(other);
  expect(restored.findings[1]).toEqual(after.findings[1]);
});

test('AC5 shows the previous price, the trend and the history', async ({ page }) => {
  await seed(page, [
    finding('Tienda A', 17.99, {
      history: [
        { price: 25, at: 0 },
        { price: 19.99, at: Date.UTC(2026, 2, 5) },
      ],
    }),
    finding('Tienda U', 30, { history: [{ price: 20, at: 0 }] }),
  ]);
  await open(page, POKEMON_30);
  await openSection(page, 2);
  const down = rows(page).filter({ hasText: 'Tienda A' });
  await expect(down).toContainText('Antes 19,99 €, ha bajado');
  await expect(rows(page).filter({ hasText: 'Tienda U' })).toContainText(
    'Antes 20,00 €, ha subido',
  );
  await down.getByText('Historial de precios').click();
  await expect(down.getByText('19,99 € · 5 mar 2026')).toBeVisible();
  await expect(down.getByText('25,00 € · fecha desconocida')).toBeVisible();
});

test('AC5c shows a saved price of 0 and does not save it until it is fixed', async ({ page }) => {
  await seed(page, [finding('Tienda Cero', 0, { language: 'FR' })]);
  await open(page, POKEMON_30);
  await openSection(page, 1);
  await expect(rows(page)).toContainText('0,00 €');
  const before = await stored(page);
  await editRow(page, 'Tienda Cero');
  await expect(field(page, 'Precio (€)')).toHaveValue('0');
  await expect(dialog(page).getByRole('combobox', { name: 'Idioma' })).toHaveValue('FR');
  await save(page);
  await expect(field(page, 'Precio (€)')).toBeVisible();
  expect(await stored(page)).toEqual(before);
});

test('AC8 asks before deleting and names the shop and the price', async ({ page }) => {
  await seed(page, [finding('Tienda A', 30), finding('Tienda C', 25)]);
  await open(page, POKEMON_30);
  await openSection(page, 2);
  await dialog(page).getByRole('button', { name: 'Borrar hallazgo Tienda A' }).click();
  await expect(confirmDialog(page)).toContainText('«Tienda A» a 30,00 €');
  await confirmDialog(page).getByRole('button', { name: 'Cancelar' }).click();
  await expect(confirmDialog(page)).toHaveCount(0);
  await expect(section(page, 2)).toBeVisible();
  expect((await stored(page)).findings).toHaveLength(2);
  await dialog(page).getByRole('button', { name: 'Borrar hallazgo Tienda A' }).click();
  await confirmDialog(page).getByRole('button', { name: 'Borrar', exact: true }).click();
  await expect(confirmDialog(page)).toHaveCount(0);
  await expect(section(page, 1)).toBeVisible();
  await expect(rows(page)).toHaveCount(1);
  expect((await stored(page)).findings.map(({ shop }: { shop: string }) => shop)).toEqual([
    'Tienda C',
  ]);
});

test('AC9 a deleted catalog finding does not come back', async ({ page }) => {
  await page.route('**/juegos/pokemon/30-aniversario/', async (route) => {
    const response = await route.fetch();
    const html = (await response.text()).replace(/<script id="ng-state"[\s\S]*?<\/script>/, '');
    await route.fulfill({ response, body: html });
  });
  await page.route('**/data/30-aniversario.json', async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    await route.fulfill({
      response,
      json: {
        ...body,
        finds: [{ n: ETB, s: 'Tienda catálogo', p: 55, u: 'https://shop.test/etb' }],
      },
    });
  });
  await page.goto(POKEMON_30);
  await page.waitForLoadState('networkidle');
  await openSection(page, 1);
  await expect(rows(page)).toContainText('Tienda catálogo');
  await dialog(page).getByRole('button', { name: 'Borrar hallazgo Tienda catálogo' }).click();
  await confirmDialog(page).getByRole('button', { name: 'Borrar', exact: true }).click();
  await expect(section(page, 0)).toBeVisible();
  const data = await stored(page);
  expect(data.findings).toEqual([]);
  expect(data.seedKeys).toHaveLength(1);
  await page.reload();
  await expect(section(page, 0)).toBeVisible();
});

test('AC10 shows every finding in the window, with no Show all', async ({ page }) => {
  await seed(
    page,
    Array.from({ length: 12 }, (_, index) => finding(`Tienda ${index + 1}`, 20 + index)),
  );
  await open(page, POKEMON_30);
  await openSection(page, 12);
  await expect(rows(page)).toHaveCount(12);
});

test('AC12 opens the shop link in another tab and keeps plain text without one', async ({
  page,
}) => {
  await seed(page, [
    finding('Tienda A', 30, { url: 'https://shop.test/a' }),
    finding('Tienda C', 35),
  ]);
  await open(page, POKEMON_30);
  await openSection(page, 2);
  const link = rows(page).getByRole('link', {
    name: 'Tienda A (se abre en una pestaña nueva)',
    exact: true,
  });
  await expect(link).toHaveAttribute('href', 'https://shop.test/a');
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  await expect(rows(page).getByRole('link', { name: 'Tienda C' })).toHaveCount(0);
  await expect(rows(page).nth(1)).toContainText('Tienda C');
});

const field = (page: Page, name: string) =>
  dialog(page).getByRole('textbox', { name, exact: true });
const save = (page: Page) => dialog(page).getByRole('button', { name: 'Guardar' }).click();
const editRow = (page: Page, shop: string) =>
  dialog(page)
    .getByRole('button', { name: `Editar ${shop}`, exact: true })
    .click();

test('AC3 adds a finding with every field and keeps it after reloading', async ({ page }) => {
  await open(page, POKEMON_30);
  await openFindings(page, ETB, 0);
  await dialog(page).getByRole('button', { name: 'Añadir hallazgo' }).click();
  await expect(dialog(page).getByRole('combobox', { name: 'Idioma' })).toHaveValue('ES');
  await field(page, 'Tienda').fill('  Tienda Nueva ');
  await field(page, 'Precio (€)').fill('17,99');
  await dialog(page).getByRole('combobox', { name: 'Idioma' }).selectOption('JP');
  await field(page, 'Enlace (opcional)').fill('https://shop.test/nueva');
  await field(page, 'Observaciones (opcional)').fill('Última unidad');
  await save(page);
  await expect(field(page, 'Tienda')).toHaveCount(0);
  for (const text of ['Tienda Nueva', '17,99 €', 'JP', 'Última unidad'])
    await expect(rows(page)).toContainText(text);
  await expect(
    rows(page).getByRole('link', {
      name: 'Tienda Nueva (se abre en una pestaña nueva)',
      exact: true,
    }),
  ).toHaveAttribute('href', 'https://shop.test/nueva');
  await dialog(page).getByRole('button', { name: 'Cerrar' }).click();
  await expect(section(page, 1)).toBeVisible();
  expect((await stored(page)).findings).toEqual([
    finding('Tienda Nueva', 17.99, {
      url: 'https://shop.test/nueva',
      language: 'JP',
      notes: 'Última unidad',
      updatedAt: expect.any(Number),
    }),
  ]);
  await page.reload();
  await openSection(page, 1);
  await expect(rows(page)).toContainText('Tienda Nueva');
  await expect(rows(page)).toContainText('17,99 €');
});

test('AC4 does not save invalid fields and announces each error', async ({ page }) => {
  await open(page, POKEMON_30);
  await openFindings(page, ETB, 0);
  await dialog(page).getByRole('button', { name: 'Añadir hallazgo' }).click();
  await save(page);
  await expect(dialog(page)).toContainText('Este campo es obligatorio.');
  await expect(dialog(page)).toContainText('Escribe un importe mayor que 0.');
  await expect(field(page, 'Tienda')).toHaveAttribute('aria-invalid', 'true');
  await expect(field(page, 'Precio (€)')).toHaveAttribute('aria-invalid', 'true');
  await field(page, 'Tienda').fill('Tienda X');
  for (const price of ['0', 'abc']) {
    await field(page, 'Precio (€)').fill(price);
    await save(page);
    await expect(dialog(page)).toContainText('Escribe un importe mayor que 0.');
  }
  await field(page, 'Precio (€)').fill('10');
  for (const url of ['javascript:alert(1)', 'http://']) {
    await field(page, 'Enlace (opcional)').fill(url);
    await save(page);
    await expect(dialog(page)).toContainText('Escribe un enlace http o https válido');
    await expect(field(page, 'Enlace (opcional)')).toHaveAttribute('aria-invalid', 'true');
  }
  await expect(field(page, 'Precio (€)')).toBeVisible();
  expect(await stored(page)).toBeUndefined();
});

test('AC5 AC5b changes the price and keeps the previous one in the history', async ({ page }) => {
  await seed(page, [
    finding('Tienda A', 19.99, { updatedAt: Date.UTC(2026, 2, 5) }),
    finding('Tienda B', 30, { updatedAt: undefined }),
  ]);
  await open(page, POKEMON_30);
  await openSection(page, 2);
  await editRow(page, 'Tienda A');
  await expect(field(page, 'Precio (€)')).toHaveValue('19,99');
  await field(page, 'Precio (€)').fill('17,99');
  await save(page);
  await expect(field(page, 'Precio (€)')).toHaveCount(0);
  const first = rows(page).filter({ hasText: 'Tienda A' });
  await expect(first).toContainText('17,99 €');
  await expect(first).toContainText('Antes 19,99 €, ha bajado');
  await first.getByText('Historial de precios').click();
  await expect(first.getByText('19,99 € · 5 mar 2026')).toBeVisible();
  await editRow(page, 'Tienda B');
  await field(page, 'Precio (€)').fill('28');
  await save(page);
  const second = rows(page).filter({ hasText: 'Tienda B' });
  await second.getByText('Historial de precios').click();
  await expect(second.getByText('30,00 € · fecha desconocida')).toBeVisible();
});

test('AC9 an edited catalog finding replaces the original after reloading', async ({ page }) => {
  await page.route('**/juegos/pokemon/30-aniversario/', async (route) => {
    const response = await route.fetch();
    const html = (await response.text()).replace(/<script id="ng-state"[\s\S]*?<\/script>/, '');
    await route.fulfill({ response, body: html });
  });
  await page.route('**/data/30-aniversario.json', async (route) => {
    const response = await route.fetch();
    const body = await response.json();
    await route.fulfill({
      response,
      json: {
        ...body,
        finds: [{ n: ETB, s: 'Tienda catálogo', p: 55, u: 'https://shop.test/etb' }],
      },
    });
  });
  await page.goto(POKEMON_30);
  await page.waitForLoadState('networkidle');
  await openSection(page, 1);
  await editRow(page, 'Tienda catálogo');
  await expect(dialog(page).getByRole('combobox', { name: 'Idioma' })).toHaveValue('');
  await dialog(page).getByRole('combobox', { name: 'Idioma' }).selectOption('ES');
  await field(page, 'Tienda').fill('Tienda cambiada');
  await field(page, 'Precio (€)').fill('45');
  await field(page, 'Enlace (opcional)').fill('https://shop.test/otra');
  await save(page);
  await expect(rows(page)).toHaveCount(1);
  await expect(rows(page)).toContainText('Tienda cambiada');
  await expect(rows(page)).toContainText('45,00 €');
  await page.reload();
  await openSection(page, 1);
  await expect(rows(page)).toHaveCount(1);
  await expect(rows(page)).toContainText('Tienda cambiada');
  await expect(rows(page)).toContainText('45,00 €');
  await expect(rows(page)).not.toContainText('Tienda catálogo');
});

test('AC13 keeps the form and the saved data when it cannot save', async ({ page }) => {
  await seed(page, [finding('Tienda A', 30)]);
  await open(page, POKEMON_30);
  await openSection(page, 1);
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError');
    };
  });
  await dialog(page).getByRole('button', { name: 'Añadir hallazgo' }).click();
  await field(page, 'Tienda').fill('Tienda Nueva');
  await field(page, 'Precio (€)').fill('12');
  await save(page);
  await expect(dialog(page).getByText('No se ha podido guardar.', { exact: false })).toBeVisible();
  await expect(field(page, 'Tienda')).toHaveValue('Tienda Nueva');
  await dialog(page).getByRole('button', { name: 'Cancelar' }).click();
  await expect(rows(page)).toHaveCount(1);
  await editRow(page, 'Tienda A');
  await field(page, 'Precio (€)').fill('20');
  await save(page);
  await expect(dialog(page).getByText('No se ha podido guardar.', { exact: false })).toBeVisible();
  await dialog(page).getByRole('button', { name: 'Cancelar' }).click();
  await expect(rows(page)).toContainText('30,00 €');
  expect((await stored(page)).findings).toEqual([finding('Tienda A', 30)]);
});

test('AC11 offers the first finding after creating a product', async ({ page }) => {
  await open(page, POKEMON_30);
  await page.getByRole('button', { name: 'Añadir producto' }).click();
  const form = anyDialog(page);
  await form.getByRole('textbox', { name: 'Nombre', exact: true }).fill('Caja nueva');
  await form.getByRole('textbox', { name: 'Sobres', exact: true }).fill('10');
  await form.getByRole('button', { name: 'Guardar' }).click();
  await expect(form.getByText('Añadir su primer hallazgo').first()).toBeVisible();
  await form.getByRole('button', { name: 'Cancelar' }).click();
  await expect(form).toHaveCount(0);
  await page.getByRole('button', { name: 'Añadir producto' }).click();
  await form.getByRole('textbox', { name: 'Nombre', exact: true }).fill('Caja segunda');
  await form.getByRole('textbox', { name: 'Sobres', exact: true }).fill('10');
  await form.getByRole('button', { name: 'Guardar' }).click();
  await form.getByRole('button', { name: 'Añadir su primer hallazgo' }).click();
  await expect(form.getByRole('textbox', { name: 'Tienda', exact: true })).toBeFocused();
  await form.getByRole('textbox', { name: 'Tienda', exact: true }).fill('Tienda Primera');
  await form.getByRole('textbox', { name: 'Precio (€)', exact: true }).fill('30');
  await form.getByRole('button', { name: 'Guardar' }).click();
  await expect(form).toHaveCount(0);
  const own = page
    .getByRole('listitem')
    .filter({ has: page.getByRole('heading', { level: 2, name: 'Caja segunda', exact: true }) });
  await expect(
    own.getByRole('button', { name: 'Hallazgos · 1 de Caja segunda', exact: true }),
  ).toBeVisible();
  await openFindings(page, 'Caja segunda', 1);
  const reopened = cardDialog(page, 'Caja segunda');
  await expect(reopened.getByRole('button', { name: 'Añadir hallazgo' })).toBeVisible();
  await expect(reopened.getByRole('textbox')).toHaveCount(0);
});

test('5a-13 hides Add a finding while a form is open and gives the focus back', async ({
  page,
}) => {
  await seed(page, [finding('Tienda A', 30)]);
  await open(page, POKEMON_30);
  await openSection(page, 1);
  const add = dialog(page).getByRole('button', { name: 'Añadir hallazgo' });
  await add.click();
  await expect(add).toHaveCount(0);
  await expect(dialog(page).getByRole('group', { name: 'Oferta', exact: true })).toBeVisible();
  await expect(dialog(page).getByRole('group', { name: 'Detalles', exact: true })).toBeVisible();
  await dialog(page).getByRole('button', { name: 'Cancelar' }).click();
  await expect(add).toBeFocused();
  await editRow(page, 'Tienda A');
  await expect(add).toHaveCount(0);
  await dialog(page).getByRole('button', { name: 'Cancelar' }).click();
  await expect(add).toBeVisible();
  await expect(
    dialog(page).getByRole('button', { name: 'Editar Tienda A', exact: true }),
  ).toBeFocused();
});
