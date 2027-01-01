import { expect, test } from '@playwright/test';

test('[coleccion-expansiones] AC1 names the collection on the page of its expansion', async ({
  page,
}) => {
  await page.goto('/juegos/pokemon/dominio-delta/');
  await expect(page.getByRole('main').getByText('Megaevolución', { exact: true })).toBeVisible();
});
