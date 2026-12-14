import { Page, expect } from '@playwright/test';
import { LIBRARY_KEY, MARKUP, OWN_PAGE, SEED, openSeeded, test } from './support/backup';

const heading = (page: Page) => page.getByRole('heading', { level: 1 });
const data = (page: Page) => page.locator('script[type="application/ld+json"]');
const image = (page: Page) => page.locator('meta[property="og:image"]');
const canonical = (page: Page) => page.locator('link[rel="canonical"]');
const robots = (page: Page) => page.locator('meta[name="robots"]');
const follow = (page: Page, name: string) => page.getByRole('link', { name, exact: true }).click();

const expectPublicHome = async (page: Page) => {
  await expect(heading(page)).toHaveText('BoosterMath');
  await expect(data(page)).toHaveCount(1);
  expect(await data(page).textContent()).toContain('"@type":"WebApplication"');
  await expect(image(page)).toHaveCount(1);
  await expect(canonical(page)).toHaveAttribute('href', 'https://boostermath.com.es/');
  await expect(robots(page)).toHaveCount(0);
};

const expectHidden = async (page: Page, title: string) => {
  await expect(heading(page)).toHaveAccessibleName(title);
  await expect(robots(page)).toHaveAttribute('content', 'noindex');
  await expect(data(page)).toHaveCount(0);
  await expect(image(page)).toHaveCount(0);
  await expect(canonical(page)).toHaveCount(0);
};

test('leaves no metadata on a private view and restores it once on a public one', async ({
  page,
}) => {
  await openSeeded(page, '/', {});
  await expectPublicHome(page);
  await follow(page, 'Favoritos');
  await expectHidden(page, 'Favoritos');
  await follow(page, 'BoosterMath');
  await expectPublicHome(page);
});

test('hides an own game and an own expansion, without structured data', async ({ page }) => {
  await openSeeded(page, '/', { [LIBRARY_KEY]: SEED[LIBRARY_KEY] });
  await expectPublicHome(page);
  await page.getByRole('main').getByRole('link', { name: 'Mi juego' }).first().click();
  await expectHidden(page, 'Mi juego');
  await page
    .getByRole('main')
    .locator(`a[href="${OWN_PAGE.slice(0, -1)}"]`)
    .click();
  await expectHidden(page, MARKUP);
});
