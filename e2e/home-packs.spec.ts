import { Page, expect } from '@playwright/test';
import { open, openSeeded, test } from './support/backup';
import { NARROW_WIDTHS, boxOf, expectFits, expectTapTarget, useWideFont } from './support/fit';
import {
  chooseGame,
  gamePicker,
  openGamePage,
  packLink,
  packLinks,
  packList,
} from './support/home';
import { chooseLanguage } from './support/nav';
import { button, dialog, heading } from './support/own-list';
import {
  BARE_GAME,
  FIRST,
  FIRST_FULL,
  FIRST_ID,
  FIRST_LOGO,
  LONG_GAME,
  LONG_LIBRARY,
  OWN_EXPANSION,
  OWN_GAME,
  WITHOUT_LOGO,
  library,
} from './support/packs';

test.use({ reducedMotion: 'reduce' });

const POKEMON_EXPANSIONS = 10;
const FIRST_HEADING = 'Celebración 30';
const gameButton = (page: Page, name: string) => gamePicker(page).getByRole('button', { name });
const expectChosen = async (page: Page, name: string) => {
  await expect(gameButton(page, name)).toHaveAttribute('aria-pressed', 'true');
  await expect(gamePicker(page).getByRole('button', { pressed: true })).toHaveCount(1);
};
const hrefs = (page: Page) =>
  packLinks(page).evaluateAll((links) => links.map((link) => link.getAttribute('href')));
const logo = (page: Page) => packLink(page, FIRST).locator(`img[src$="${FIRST_ID}.webp"]`);
const expectFallback = async (page: Page, name: string) => {
  await expect(packLink(page, name)).toHaveAccessibleName(name);
  await expect(packLink(page, name).getByText(name, { exact: true })).toHaveCount(2);
};
const perRow = async (page: Page) => {
  const boxes = await Promise.all((await packLinks(page).all()).map(boxOf));
  const rows = [...new Set(boxes.map(({ y }) => Math.round(y)))].map((top) =>
    boxes.filter(({ y }) => Math.round(y) === top),
  );
  return { first: rows[0].length, last: rows[rows.length - 1] };
};

test('4a-1 a new visit chooses the first game and shows one pack for each expansion', async ({
  page,
}) => {
  await open(page, '/');
  await expect(gamePicker(page).getByRole('button').first()).toHaveAccessibleName(/Pokémon/);
  await expectChosen(page, 'Pokémon');
  await expect(packLinks(page)).toHaveCount(POKEMON_EXPANSIONS);
});

test('4a-2 choosing another game shows only its packs, marked without colour', async ({ page }) => {
  await openSeeded(page, '/', library());
  const border = (name: string) =>
    gameButton(page, name).evaluate((element) => getComputedStyle(element).borderTopWidth);
  await chooseGame(page, OWN_GAME);
  await expectChosen(page, OWN_GAME);
  await expect(page).toHaveURL(/localhost:\d+\/$/);
  await expect(packLinks(page)).toHaveCount(1);
  await expect(packLink(page, OWN_EXPANSION)).toBeVisible();
  await expect(gameButton(page, OWN_GAME).locator('app-icon')).toHaveCount(1);
  await expect(gameButton(page, 'Pokémon').locator('app-icon')).toHaveCount(0);
  expect(await border(OWN_GAME)).not.toBe(await border('Pokémon'));
});

test('keeps the chosen game on the way back and starts over from the header', async ({ page }) => {
  await openSeeded(page, '/', library());
  await chooseGame(page, OWN_GAME);
  await packLink(page, OWN_EXPANSION).click();
  await expect(heading(page)).toHaveText(OWN_EXPANSION);
  await page.goBack();
  await expectChosen(page, OWN_GAME);
  await packLink(page, OWN_EXPANSION).click();
  await expect(heading(page)).toHaveText(OWN_EXPANSION);
  await page.getByRole('banner').getByRole('link', { name: 'BoosterMath' }).click();
  await expectChosen(page, 'Pokémon');
  await expect(packLinks(page)).toHaveCount(POKEMON_EXPANSIONS);
});

test('4a-2 adds the first expansion from the home and keeps the game on the way back', async ({
  page,
}) => {
  await openSeeded(page, '/', library());
  await chooseGame(page, BARE_GAME);
  await button(page, 'Añadir la primera expansión').click();
  await dialog(page).getByRole('textbox', { name: 'Nombre' }).fill('Primer capítulo');
  await dialog(page).getByRole('button', { name: 'Guardar' }).click();
  await expect(page).toHaveURL(/\/juegos\/vacio\/primer-capitulo\/?$/);
  await expect(heading(page)).toHaveText('Primer capítulo');
  await page.goBack();
  await expectChosen(page, BARE_GAME);
  await expect(packLink(page, 'Primer capítulo')).toBeVisible();
});

const OPENERS = [
  { name: 'a click', act: (page: Page) => packLink(page, FIRST).click() },
  { name: 'Enter', act: (page: Page) => packLink(page, FIRST).press('Enter') },
];

for (const { name, act } of OPENERS) {
  test(`4a-3 ${name} on a pack opens its expansion`, async ({ page }) => {
    await open(page, '/');
    await act(page);
    await expect(page).toHaveURL(new RegExp(`/juegos/pokemon/${FIRST_ID}/?$`));
  });
}

test.describe('with a touch screen at 360 px', () => {
  test.use({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });

  test('4a-3 a tap on a pack opens its expansion', async ({ page }) => {
    await open(page, '/');
    await packLink(page, FIRST).tap();
    await expect(page).toHaveURL(new RegExp(`/juegos/pokemon/${FIRST_ID}/?$`));
  });

  test('gives 44 px targets to the games, the packs and the hidden games button', async ({
    page,
  }) => {
    await openSeeded(page, '/', library({ hiddenGames: ['pokemon'] }));
    await expectTapTarget(gamePicker(page).getByRole('button'));
    await expectTapTarget(packLinks(page));
    await expectTapTarget(button(page, 'Nuevo juego'));
    await expectTapTarget(page.getByRole('button', { name: /^Mostrar juegos ocultos/ }));
  });
});

test('4a-4 shows the logo, or the name in the middle of the pack, and the name below', async ({
  page,
}) => {
  await open(page, '/');
  await expect(logo(page)).toBeVisible();
  await expect(packLink(page, FIRST)).toHaveAccessibleName(FIRST);
  await expect(packLink(page, FIRST).getByText(FIRST, { exact: true })).toHaveCount(1);
  await packLink(page, WITHOUT_LOGO).scrollIntoViewIfNeeded();
  await expectFallback(page, WITHOUT_LOGO);
});

test('4a-4 keeps the full name on the game page, and the name the user gives', async ({ page }) => {
  await open(page, '/juegos/pokemon/');
  await expect(packList(page).getByText(FIRST_FULL, { exact: true })).toBeVisible();
  await openSeeded(
    page,
    '/',
    library({ expansionEdits: { [FIRST_ID]: { name: 'Mi aniversario' } } }),
  );
  await expect(packLink(page, 'Mi aniversario')).toBeVisible();
  await expect(packLink(page, FIRST)).toHaveCount(0);
});

test('4a-4 shows the name when the logo fails', async ({ page }) => {
  await page.route(FIRST_LOGO, (route) => route.abort());
  await open(page, '/');
  await expectFallback(page, FIRST);
  await expect(logo(page)).toHaveCount(0);
});

test('keeps the box, the name and the link of a pack whose picture fails', async ({ page }) => {
  await page.route('**/booster.webp', (route) => route.abort());
  await open(page, '/');
  const box = await boxOf(packLink(page, FIRST));
  expect(box.height).toBeGreaterThan(box.width * 1.6);
  await expect(packLink(page, FIRST).getByText(FIRST, { exact: true })).toBeVisible();
  await packLink(page, FIRST).click();
  await expect(page).toHaveURL(new RegExp(`/juegos/pokemon/${FIRST_ID}/?$`));
});

for (const language of ['es', 'en'] as const) {
  for (const [width, expected] of [
    [320, 2],
    [360, 2],
    [1024, 4],
    [1280, 5],
    [1440, 5],
  ]) {
    test(`4a-5 puts ${expected} packs in a row at ${width} px in ${language}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await open(page, '/');
      await chooseLanguage(page, language);
      await expect(page.locator('html')).toHaveAttribute('lang', language);
      await expect(packLinks(page)).toHaveCount(POKEMON_EXPANSIONS);
      const { first, last } = await perRow(page);
      expect(first).toBe(expected);
      const list = await boxOf(packList(page));
      const final = last[last.length - 1];
      const start = last[0].x - list.x;
      const end = list.x + list.width - (final.x + final.width);
      expect(Math.abs(start - end)).toBeLessThanOrEqual(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
        width,
      );
    });
  }

  for (const width of NARROW_WIDTHS) {
    test(`fits a wide system font in ${language} at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await openSeeded(page, '/', LONG_LIBRARY);
      await chooseLanguage(page, language);
      await expect(page.locator('html')).toHaveAttribute('lang', language);
      await useWideFont(page);
      const main = page.getByRole('main');
      const games = gamePicker(page).getByRole('button');
      await expectFits(page, width, [games, packLinks(page)]);
      expect((await perRow(page)).first).toBe(2);
      await games.last().click();
      await expectFits(page, width, [games, packLinks(page), main.getByRole('heading')]);
      await openGamePage(page, LONG_GAME);
      await expectFits(page, width, [packLinks(page)]);
    });
  }
}

test('4a-7 has no shortcut to the last expansion after visiting one', async ({ page }) => {
  await open(page, '/');
  await packLink(page, FIRST).click();
  await expect(heading(page)).toContainText(FIRST_HEADING);
  await page.getByRole('banner').getByRole('link', { name: 'BoosterMath' }).click();
  await expect(packLink(page, FIRST)).toBeVisible();
  await expect(page.getByRole('link', { name: /^Seguir con/ })).toHaveCount(0);
});

test('4a-8 shows own games, leaves hidden ones out and brings them back', async ({ page }) => {
  await openSeeded(page, '/', library({ hiddenGames: ['pokemon'] }));
  await expect(gameButton(page, 'Pokémon')).toHaveCount(0);
  await expectChosen(page, OWN_GAME);
  await expect(packLink(page, OWN_EXPANSION)).toBeVisible();
  await chooseGame(page, BARE_GAME);
  await button(page, 'Mostrar juegos ocultos (1)').click();
  await expect(gameButton(page, 'Pokémon')).toBeVisible();
  await expectChosen(page, BARE_GAME);
});

test('4a-12 opens the game page with the same packs, their lines and the actions', async ({
  page,
}) => {
  await open(page, '/');
  await packLink(page, FIRST).click();
  await expect(heading(page)).toContainText(FIRST_HEADING);
  await page.getByRole('banner').getByRole('link', { name: 'BoosterMath' }).click();
  await expect(packLinks(page)).toHaveCount(POKEMON_EXPANSIONS);
  const onHome = await hrefs(page);
  await openGamePage(page, 'Pokémon');
  await expect(page).toHaveURL(/\/juegos\/pokemon\/?$/);
  await expect(packLinks(page)).toHaveCount(POKEMON_EXPANSIONS);
  expect(await hrefs(page)).toEqual(onHome);
  await expect(button(page, 'Nueva expansión')).toBeVisible();
  await expect(button(page, 'Editar juego')).toBeVisible();
  for (const link of await packLinks(page).all()) {
    await expect(link).toHaveAccessibleName(/(\d{4}|Sin fecha) · \d+ productos?/);
  }
  await expect(packLinks(page).filter({ hasText: 'Última visitada' })).toHaveCount(1);
  await expect(packList(page).getByRole('link', { name: /^Celebración 30/ })).toHaveAccessibleName(
    /Última visitada/,
  );
});
