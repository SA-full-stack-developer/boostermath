import { Page, expect, test } from '@playwright/test';

const MEGA = 'Megaevolución';
const MEGA_EXPANSIONS = [
  'Puños Fluidos',
  'Dominio Delta',
  'Oscuridad Absoluta',
  'Caos Creciente',
  'Equilibrio Perfecto',
  'Héroes Ascendentes',
  'Fuegos Fantasmales',
  'Megaevolución',
];

const packsUnder = (page: Page, title: string) =>
  page
    .getByRole('main')
    .getByRole('heading', { level: 3, name: title, exact: true })
    .locator('xpath=following-sibling::ul[1]')
    .getByRole('link');

test('[coleccion-expansiones] AC1 names the collection on the page of its expansion', async ({
  page,
}) => {
  await page.goto('/juegos/pokemon/dominio-delta/');
  await expect(page.getByRole('main').getByText(MEGA, { exact: true })).toBeVisible();
});

test('[coleccion-expansiones] AC1 AC2b shows the eight packs under the Megaevolución logo', async ({
  page,
}) => {
  await page.goto('/?juego=pokemon');
  await expect(page.getByRole('img', { name: MEGA, exact: true })).toBeVisible();
  await expect(packsUnder(page, MEGA)).toHaveText(MEGA_EXPANSIONS.map((name) => new RegExp(name)));
});
