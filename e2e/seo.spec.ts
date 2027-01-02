import { Page, expect } from '@playwright/test';
import {
  CATALOG_PAGE,
  ETB,
  LIBRARY_KEY,
  MARKUP,
  OWN_PAGE,
  SEED,
  openSeeded,
  test,
} from './support/backup';
import { chooseGame, gamePicker, packLinks, packList } from './support/home';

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

test('4a-6 offers every game of two on the home before anything is opened', async ({ page }) => {
  await openSeeded(page, '/', { [LIBRARY_KEY]: SEED[LIBRARY_KEY] });
  for (const id of ['pokemon', OWN_PAGE.split('/')[2]]) {
    const name = id === 'pokemon' ? 'Pokémon' : 'Mi juego';
    await expect(gamePicker(page).getByRole('button', { name })).toBeVisible();
  }
});

test('hides an own game and an own expansion, without structured data', async ({ page }) => {
  await openSeeded(page, '/', { [LIBRARY_KEY]: SEED[LIBRARY_KEY] });
  await expectPublicHome(page);
  await chooseGame(page, 'Mi juego');
  await page
    .getByRole('main')
    .locator(`a[href="${OWN_PAGE.slice(0, -1)}"]`)
    .click();
  await expectHidden(page, MARKUP);
});

test.describe('AC21 a public expansion without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('reads every product as a heading, with the back inert and no controls', async ({
    page,
  }) => {
    await page.goto(CATALOG_PAGE);
    const cards = page.locator('app-product-item');
    await expect(cards).toHaveCount(41);
    await expect(page.getByRole('heading', { level: 2, name: ETB, exact: true })).toBeVisible();
    await expect(cards.getByRole('heading', { level: 2 })).toHaveCount(41);
    const backs = cards.getByRole('group', { name: /^(Reverso de|Back of) /, includeHidden: true });
    await expect(backs).toHaveCount(41);
    for (const back of await backs.all()) await expect(back).toHaveAttribute('inert', '');
    await expect(cards.getByRole('button')).toHaveCount(0);
    await expect(cards.locator('[aria-pressed="true"]:not([id$=":extras"])')).toHaveCount(0);
  });
});

test.describe('4a-6 the home without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('links every expansion and explains the calculation', async ({ page, request }) => {
    const games: { id: string; name: string; expansions: string[] }[] = await (
      await request.get('/data/games.json')
    ).json();
    await page.goto('/');
    for (const file of games[0].expansions) {
      const href = `/juegos/${games[0].id}/${file.replace('.json', '')}`;
      await expect(packList(page).locator(`a[href="${href}"]`)).toBeVisible();
    }
    await expect(packLinks(page)).toHaveCount(games[0].expansions.length);
    for (const title of ['Qué significa el veredicto', 'Límites']) {
      await expect(page.getByRole('heading', { level: 2, name: title })).toBeVisible();
    }
    await expect(page.getByRole('main')).toContainText(
      'BoosterMath resta al precio el valor de los extras',
    );
  });
});
