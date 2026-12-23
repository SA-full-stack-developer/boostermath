import { expect, test } from '@playwright/test';
import { chooseLanguage } from './support/nav';

test('AC11 AC12 explains the price per booster and dates the home in English', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  await chooseLanguage(page, 'en');

  const main = page.getByRole('main');
  await expect(main).toContainText('The price per booster is what each booster');
  await expect(main).toContainText('Updated on');
  await expect(main.locator('time[data-updated]')).toHaveAttribute(
    'datetime',
    /^\d{4}-\d{2}-\d{2}$/,
  );
  await expect(main.getByRole('heading', { level: 2 })).toHaveText([
    'How to use it',
    'Choose a game',
    'Expansions',
  ]);
  const footer = page.getByRole('contentinfo');
  await expect(footer).toContainText('What the verdict means');
  await expect(footer).toContainText('Limits');
  await footer.getByRole('link', { name: 'How it is calculated' }).click();
  await expect(page).toHaveURL('/metodologia');
});

test('AC11 AC12 summarises and dates a game and its expansion in English', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/juegos/pokemon');
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  await chooseLanguage(page, 'en');

  const main = page.getByRole('main');
  const date = main.locator('time[data-updated]');
  await expect(main).toContainText(
    /Pokémon: \d+ expansions with the price per booster of their products/,
  );
  await expect(main).toContainText('Updated on');
  await expect(date).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}$/);
  await expect(main).toContainText('CNY, HKD and KRW: ECB reference rate of');
  await expect(main).not.toContainText('referencia BCE');

  await main.getByRole('link', { name: /^Megaevolución \(/ }).click();
  await expect(main).toContainText(
    /: \d+ products\. Price per booster: ideal \d+,\d{2} € and maximum \d+,\d{2} €\./,
  );
  await expect(main).toContainText('Updated on');
  await expect(date).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}$/);
  await expect(main).toContainText('CNY, HKD and KRW: ECB reference rate of 16/10/2026.');
  await expect(main).not.toContainText('referencia BCE');
});

test('AC11 shows no summary nor date on an own game and expansion', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  const main = page.getByRole('main');
  const dialog = page.getByRole('dialog');

  await main.getByRole('button', { name: 'Nuevo juego' }).click();
  await dialog.getByLabel('Nombre', { exact: true }).fill('Mi juego');
  await dialog.getByRole('button', { name: 'Guardar' }).click();
  await expect(page).toHaveURL(/\/juegos\/mi-juego$/);
  await main.getByRole('button', { name: 'Nueva expansión' }).click();
  await dialog.getByLabel('Nombre', { exact: true }).fill('Mi expansión');
  await dialog.getByRole('button', { name: 'Guardar' }).click();

  const heading = main.getByRole('heading', { level: 1 });
  await expect(heading).toHaveText('Mi expansión');
  await expect(main).not.toContainText('Precio por sobre');
  await expect(main.locator('time[data-updated]')).toHaveCount(0);
  await main.getByRole('link', { name: 'Todas las expansiones de Mi juego' }).click();
  await expect(main.getByRole('link', { name: /Mi expansión/ })).toBeVisible();
  await expect(main).toContainText('1 expansión. Ábrela');
  await expect(main.locator('time[data-updated]')).toHaveCount(0);
});
