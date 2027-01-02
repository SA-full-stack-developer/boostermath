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

test('AC11 AC12 shows no summary nor date on a catalog expansion in English', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/juegos/pokemon');
  await expect(page).toHaveURL('/?juego=pokemon');
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  await chooseLanguage(page, 'en');

  const main = page.getByRole('main');
  const date = main.locator('time[data-updated]');
  await main.getByRole('link', { name: /^Mega/ }).first().click();
  await expect(main.getByRole('heading', { level: 1 })).toHaveText(/^Mega/);
  await expect(main).not.toContainText(/: \d+ products\./);
  await expect(main).not.toContainText('Updated on');
  await expect(date).toHaveCount(0);
  await expect(main).not.toContainText('ECB reference rate');
  await expect(main).not.toContainText('referencia BCE');
});

test('AC11 shows no summary nor date on an own expansion', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  const main = page.getByRole('main');
  const dialog = page.getByRole('dialog');

  await main.getByRole('button', { name: 'Nuevo juego' }).click();
  await dialog.getByLabel('Nombre', { exact: true }).fill('Mi juego');
  await dialog.getByRole('button', { name: 'Guardar' }).click();
  await expect(main.getByRole('button', { name: 'Mi juego' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await main.getByRole('button', { name: 'Nueva expansión' }).click();
  await dialog.getByLabel('Nombre', { exact: true }).fill('Mi expansión');
  await dialog.getByRole('button', { name: 'Guardar' }).click();

  const heading = main.getByRole('heading', { level: 1 });
  await expect(heading).toHaveText('Mi expansión');
  await expect(main).not.toContainText('Precio por sobre');
  await expect(main.locator('time[data-updated]')).toHaveCount(0);
  await page.goBack();
  await expect(main.getByRole('link', { name: /Mi expansión/ })).toBeVisible();
});
