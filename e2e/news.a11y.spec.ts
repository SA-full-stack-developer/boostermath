import { Page, expect, test } from '@playwright/test';
import { audit, seed } from './support/own-list';

const CATALOG = [
  { n: 'Pokeguardian', u: 'https://www.pokeguardian.com/' },
  { n: 'Stock TCG', u: 'https://stocktcg.net/noticias' },
];
const DATA = {
  mine: [{ name: 'Mi tienda', url: 'https://shop.test/' }],
  hidden: [CATALOG[1].u],
};

const open = async (page: Page, width = 360) => {
  await page.route('**/data/noticias.json', (route) => route.fulfill({ json: CATALOG }));
  await seed(page, 'boostermath.v2.news', DATA);
  await page.setViewportSize({ width, height: 740 });
  await page.goto('/news');
  await page.waitForLoadState('networkidle');
  await expect(page.getByRole('link', { name: /^Mi tienda/ })).toBeVisible();
};
for (const width of [360, 1280]) {
  test(`AC20 the news page passes the audit at ${width} px`, async ({ page }) => {
    await open(page, width);
    await audit(page, width);
  });
}

test('AC20 the form errors and the confirmation pass the audit', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Añadir', exact: true }).click();
  await page.getByRole('button', { name: 'Guardar', exact: true }).click();
  await expect(page.getByText('Este campo es obligatorio.')).toBeVisible();
  await audit(page);
  await page.getByRole('button', { name: 'Cancelar', exact: true }).click();
  await page.getByRole('button', { name: 'Quitar Mi tienda', exact: true }).click();
  await expect(page.getByRole('dialog')).toContainText('«Mi tienda»');
  await audit(page);
});

test('AC20 adds, hides, removes and restores with the keyboard', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Añadir', exact: true }).focus();
  await page.keyboard.press('Enter');
  const url = page.getByRole('textbox', { name: 'Enlace', exact: true });
  await expect(url).toBeFocused();
  await page.keyboard.type('https://teclado.test/');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('link', { name: /^teclado\.test/ })).toBeVisible();

  const hide = page.getByRole('button', { name: 'Ocultar Pokeguardian', exact: true });
  await hide.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(hide).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('link', { name: /^Pokeguardian/ })).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  const accept = page.getByRole('dialog').getByRole('button', { name: 'Ocultar', exact: true });
  await accept.focus();
  await page.keyboard.press('Enter');
  await expect(hide).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();

  const remove = page.getByRole('button', { name: 'Quitar Mi tienda', exact: true });
  await remove.focus();
  await page.keyboard.press('Enter');
  const confirm = page.getByRole('dialog').getByRole('button', { name: 'Quitar', exact: true });
  await confirm.focus();
  await page.keyboard.press('Enter');
  await expect(remove).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();

  const restore = page.getByRole('button', { name: /^Restaurar webs ocultas/ });
  await restore.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('link', { name: /^Stock TCG/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /^Pokeguardian/ })).toBeVisible();
});
