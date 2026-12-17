import { AxeBuilder } from '@axe-core/playwright';
import { Page, expect, test } from '@playwright/test';
import { chooseLanguage } from './support/nav';

const RULES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const PIXEL = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');

const open = async (page: Page, path: string) => {
  await page.route(
    (url) => url.hostname !== 'localhost',
    (route) => route.fulfill({ contentType: 'image/gif', body: PIXEL }),
  );
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto(path);
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  await page.waitForLoadState('networkidle');
};
const audit = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).withTags(RULES).analyze();
  expect(violations).toEqual([]);
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(360);
};
const dialog = (page: Page) => page.getByRole('dialog');

const POKEMON_30 = '/juegos/pokemon/30-aniversario/';
const tabTo = async (page: Page, target: ReturnType<Page['locator']>) => {
  for (let step = 0; step < 40; step++) {
    if (await target.evaluate((element) => element === document.activeElement)) return;
    await page.keyboard.press('Tab');
  }
  await expect(target).toBeFocused();
};
const ETB = 'ETB 9 sobres';
const item = (page: Page, name: string) =>
  page
    .getByRole('listitem')
    .filter({ has: page.getByRole('heading', { level: 2, name, exact: true }) });

test('AC12 the product form passes the audit at 360 px, with extras and errors', async ({
  page,
}) => {
  await open(page, POKEMON_30);
  await page.getByRole('button', { name: 'Añadir producto' }).click();
  await dialog(page).getByRole('button', { name: 'Añadir extra' }).click();
  await dialog(page).getByRole('button', { name: 'Añadir valor al extra 1' }).click();
  await dialog(page).getByRole('button', { name: 'Guardar' }).click();
  await expect(dialog(page).getByText('Este campo es obligatorio.').first()).toBeVisible();
  await audit(page);
});

test('AC12 the details, photo, notes and confirmation pass the audit at 360 px', async ({
  page,
}) => {
  await open(page, POKEMON_30);
  await item(page, ETB).getByText('Detalles').click();
  await audit(page);
  await item(page, ETB)
    .getByRole('button', { name: `Cambiar foto ${ETB}` })
    .click();
  await dialog(page).getByRole('textbox').fill('ftp://x/y.png');
  await dialog(page).getByRole('button', { name: 'Guardar' }).click();
  await expect(
    dialog(page).getByText('El enlace debe empezar por', { exact: false }),
  ).toBeVisible();
  await audit(page);
  await page.keyboard.press('Escape');
  await item(page, ETB)
    .getByRole('button', { name: `Editar observaciones ${ETB}` })
    .click();
  await dialog(page).getByRole('textbox').fill('x'.repeat(1001));
  await dialog(page).getByRole('button', { name: 'Guardar' }).click();
  await expect(dialog(page).getByText('Máximo 1000 caracteres.')).toBeVisible();
  await audit(page);
  await page.keyboard.press('Escape');
  await item(page, ETB)
    .getByRole('button', { name: `Editar producto ${ETB}` })
    .click();
  await dialog(page).getByRole('textbox', { name: 'Sobres' }).fill('10');
  await dialog(page).getByRole('button', { name: 'Guardar' }).click();
  await item(page, ETB)
    .getByRole('button', { name: `Restaurar producto ${ETB}` })
    .click();
  await expect(dialog(page)).toContainText(`«${ETB}»`);
  await audit(page);
});

test('AC12 a product with an extra is created with the keyboard only', async ({ page }) => {
  await open(page, POKEMON_30);
  const opener = page.getByRole('button', { name: 'Añadir producto' });
  await opener.focus();
  await page.keyboard.press('Enter');
  await expect(dialog(page).getByRole('textbox', { name: 'Nombre' })).toBeFocused();
  await page.keyboard.type('Caja teclado');
  await page.keyboard.press('Tab');
  await page.keyboard.type('4');
  await tabTo(page, dialog(page).getByRole('button', { name: 'Añadir extra' }));
  await page.keyboard.press('Enter');
  await tabTo(page, dialog(page).getByRole('textbox', { name: 'Descripción del extra 1' }));
  await page.keyboard.type('Promo');
  await tabTo(page, dialog(page).getByRole('textbox', { name: 'Euros del valor 1 del extra 1' }));
  await page.keyboard.type('1');
  await tabTo(page, dialog(page).getByRole('button', { name: 'Quitar valor 1 del extra 1' }));
  await page.keyboard.press('Enter');
  await expect(dialog(page).getByRole('button', { name: 'Añadir valor al extra 1' })).toBeFocused();
  await page.keyboard.press('Enter');
  await tabTo(page, dialog(page).getByRole('textbox', { name: 'Euros del valor 1 del extra 1' }));
  await page.keyboard.type('1');
  await page.keyboard.press('Enter');
  await dialog(page).getByRole('button', { name: 'Cancelar' }).click();
  await expect(dialog(page)).toHaveCount(0);
  await expect(opener).toBeFocused();
  await expect(item(page, 'Caja teclado')).toContainText('4 sobres');
});

test('AC11 the product forms follow the language and keep what the user wrote', async ({
  page,
}) => {
  await open(page, POKEMON_30);
  await item(page, ETB).getByText('Detalles').click();
  await item(page, ETB)
    .getByRole('button', { name: `Editar observaciones ${ETB}` })
    .click();
  await dialog(page).getByRole('textbox').fill('Comprada en la feria');
  await dialog(page).getByRole('button', { name: 'Guardar' }).click();
  await chooseLanguage(page, 'en');
  await expect(item(page, ETB)).toContainText('Your notes: Comprada en la feria');
  await page.getByRole('button', { name: 'Add product' }).click();
  await expect(dialog(page).getByRole('heading')).toHaveText('New product');
  await dialog(page).getByRole('textbox', { name: 'Name' }).fill(ETB.toLowerCase());
  await dialog(page).getByRole('textbox', { name: 'Packs' }).fill('1,5');
  await dialog(page).getByRole('button', { name: 'Save' }).click();
  await expect(
    dialog(page).getByText('There is already a product with that name in this expansion.'),
  ).toBeVisible();
  await expect(dialog(page).getByText('Enter a whole number of packs, 0 or more.')).toBeVisible();
  await expect(dialog(page).getByRole('textbox', { name: 'Name' })).toHaveValue(ETB.toLowerCase());
});
