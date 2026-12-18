import { AxeBuilder } from '@axe-core/playwright';
import { Page, expect, test } from '@playwright/test';
import { cardDialog, flipCard, openFindings } from './support/card';
import { chooseLanguage } from './support/nav';

const RULES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const PIXEL = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
const POKEMON_30 = '/juegos/pokemon/30-aniversario/';
const ETB = 'ETB 9 sobres';
const KEY = 'boostermath.v2.expansion.30-aniversario';
const DATA = { seedRevision: 1, seedKeys: [], products: {}, rates: {} };
const finding = (shop: string, price: number, change: Record<string, unknown> = {}) => ({
  productId: '30-aniversario/etb-9-sobres',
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
const FINDINGS = [
  finding('Tienda A', 17.99, {
    url: 'https://shop.test/a',
    notes: 'Última unidad',
    history: [
      { price: 25, at: 0 },
      { price: 19.99, at: Date.UTC(2026, 2, 5) },
    ],
  }),
  finding('Tienda B', 30, { isAvailable: false, language: 'JP' }),
  finding('Tienda C', 60),
];

const open = async (page: Page, width = 360) => {
  await page.route(
    (url) => url.hostname !== 'localhost',
    (route) => route.fulfill({ contentType: 'image/gif', body: PIXEL }),
  );
  await page.addInitScript(
    ([key, data]) => {
      if (!localStorage.length) localStorage.setItem(key as string, JSON.stringify({ v: 1, data }));
    },
    [KEY, { ...DATA, findings: FINDINGS }],
  );
  await page.setViewportSize({ width, height: 740 });
  await page.goto(POKEMON_30);
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  await page.waitForLoadState('networkidle');
};
const audit = async (page: Page, width = 360) => {
  const { violations } = await new AxeBuilder({ page }).withTags(RULES).analyze();
  expect(violations).toEqual([]);
  const scroll = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scroll).toBeLessThanOrEqual(width);
};
const dialog = (page: Page) => cardDialog(page, ETB);
const confirmDialog = (page: Page) =>
  page.getByRole('dialog', { name: /^(Borrar hallazgo|Delete finding)$/ });
const card = (page: Page) =>
  page
    .getByRole('listitem')
    .filter({ has: page.getByRole('heading', { level: 2, name: ETB, exact: true }) });
const rows = (page: Page) =>
  dialog(page)
    .getByRole('listitem')
    .filter({ has: page.getByRole('button', { name: /^Borrar hallazgo / }) });
const openSection = async (page: Page) => {
  await openFindings(page, ETB, 3);
  await expect(rows(page).first()).toBeVisible();
  await rows(page).first().getByText('Historial de precios').click();
};

test('AC16c AC16d the section with findings and history passes the audit at 360 px', async ({
  page,
}) => {
  await open(page);
  await openSection(page);
  await expect(rows(page)).toHaveCount(3);
  await audit(page);
});

test('AC16c AC16d the section passes the audit at 1280 px', async ({ page }) => {
  await open(page, 1280);
  await openSection(page);
  await audit(page, 1280);
});

test('AC16c AC16d the finding form and its errors pass the audit at 360 px', async ({ page }) => {
  await open(page);
  await openSection(page);
  await dialog(page).getByRole('button', { name: 'Añadir hallazgo' }).click();
  await audit(page);
  await dialog(page).getByRole('button', { name: 'Guardar' }).click();
  await expect(dialog(page).getByText('Este campo es obligatorio.').first()).toBeVisible();
  await audit(page);
});

test('AC16c AC16d the delete confirmation passes the audit at 360 px', async ({ page }) => {
  await open(page);
  await openSection(page);
  await dialog(page).getByRole('button', { name: 'Borrar hallazgo Tienda A' }).click();
  await expect(confirmDialog(page)).toContainText('«Tienda A»');
  await audit(page);
});

test('AC16b the form errors are announced', async ({ page }) => {
  await open(page);
  await openSection(page);
  await dialog(page).getByRole('button', { name: 'Añadir hallazgo' }).click();
  await dialog(page).getByRole('button', { name: 'Guardar' }).click();
  const shop = dialog(page).getByRole('textbox', { name: 'Tienda', exact: true });
  await expect(shop).toHaveAttribute('aria-invalid', 'true');
  const described = await shop.getAttribute('aria-describedby');
  expect(described).toBeTruthy();
  await expect(page.locator(`[id="${described}"]`)).toContainText('Este campo es obligatorio.');
  await expect(dialog(page).locator('[role="status"]').first()).toBeAttached();
});

test('AC16a the section, the form, the confirmation and the history work with the keyboard', async ({
  page,
}) => {
  await open(page);
  await flipCard(page, ETB);
  const summary = card(page).getByRole('button', {
    name: `Hallazgos · 3 de ${ETB}`,
    exact: true,
  });
  await summary.focus();
  await page.keyboard.press('Enter');
  await expect(rows(page).first()).toBeVisible();
  const history = rows(page).first().getByText('Historial de precios');
  await history.focus();
  await page.keyboard.press('Enter');
  await expect(rows(page).first().getByText('19,99 € · 5 mar 2026')).toBeVisible();

  const add = dialog(page).getByRole('button', { name: 'Añadir hallazgo' });
  await add.focus();
  await page.keyboard.press('Enter');
  await expect(dialog(page).getByRole('textbox', { name: 'Tienda', exact: true })).toBeFocused();
  await dialog(page).getByRole('button', { name: 'Cancelar' }).click();
  await expect(dialog(page).getByRole('textbox', { name: 'Tienda', exact: true })).toHaveCount(0);
  await expect(add).toBeFocused();

  const edit = dialog(page).getByRole('button', { name: 'Editar Tienda A', exact: true });
  await edit.focus();
  await page.keyboard.press('Enter');
  await expect(dialog(page).getByRole('button', { name: 'Guardar' })).toBeVisible();
  await dialog(page).getByRole('button', { name: 'Cancelar' }).click();
  await expect(edit).toBeFocused();

  const remove = dialog(page).getByRole('button', { name: 'Borrar hallazgo Tienda A' });
  await remove.focus();
  await page.keyboard.press('Enter');
  await expect(confirmDialog(page)).toContainText('«Tienda A»');
  await page.keyboard.press('Escape');
  await expect(confirmDialog(page)).toHaveCount(0);
  await expect(remove).toBeFocused();
});

test('AC15 the section and the forms follow the language and keep shops and notes', async ({
  page,
}) => {
  await open(page);
  await chooseLanguage(page, 'en');
  await openFindings(page, ETB, 3);
  const first = dialog(page).getByRole('listitem').filter({ hasText: 'Tienda A' }).first();
  await expect(first).toBeVisible();
  await expect(first).toContainText('Última unidad');
  await expect(first).toContainText('Before 19,99 €');
  await dialog(page).getByRole('button', { name: 'Add finding' }).click();
  await expect(dialog(page).getByRole('textbox', { name: 'Shop', exact: true })).toBeVisible();
  await dialog(page).getByRole('button', { name: 'Save' }).click();
  await expect(dialog(page).getByText('This field is required.').first()).toBeVisible();
  await dialog(page).getByRole('button', { name: 'Close' }).click();
  await chooseLanguage(page, 'es');
  await expect(
    card(page).getByRole('button', { name: `Hallazgos · 3 de ${ETB}`, exact: true }),
  ).toBeVisible();
});
