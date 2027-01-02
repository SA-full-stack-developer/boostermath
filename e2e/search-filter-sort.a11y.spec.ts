import { AxeBuilder } from '@axe-core/playwright';
import { Locator, Page, expect, test } from '@playwright/test';
import { closeFilters, filtersDialog, filtersToggle, openFilters } from './support/filters';

const RULES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];
const PIXEL = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
const POKEMON_30 = '/juegos/pokemon/30-aniversario/';
const KEY = 'boostermath.v2.expansion.30-aniversario';
const MARKED = {
  '30-aniversario/etb-9-sobres': { isFavorite: true, isWished: true, isObtained: true },
  '30-aniversario/minilata-2-sobres': { isFavorite: true, isWished: true, isObtained: true },
};
const LISTS = [POKEMON_30, '/favorites', '/wishlist', '/obtained'];

const open = async (page: Page, path: string, width = 360) => {
  await page.route(
    (url) => url.hostname !== 'localhost',
    (route) => route.fulfill({ contentType: 'image/gif', body: PIXEL }),
  );
  await page.addInitScript(
    ([key, data]) => {
      if (!localStorage.length) localStorage.setItem(key as string, JSON.stringify({ v: 1, data }));
    },
    [KEY, { seedRevision: 1, seedKeys: [], findings: [], rates: {}, products: MARKED }],
  );
  await page.setViewportSize({ width, height: 740 });
  await page.goto(path);
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  await page.waitForLoadState('networkidle');
};
const audit = async (page: Page, width: number) => {
  const { violations } = await new AxeBuilder({ page }).withTags(RULES).analyze();
  expect(violations).toEqual([]);
  const scroll = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(scroll).toBeLessThanOrEqual(width);
};
const main = (page: Page) => page.getByRole('main');
const search = (page: Page) => main(page).getByRole('searchbox', { name: 'Buscar producto' });
const count = (page: Page) =>
  main(page)
    .getByRole('status')
    .filter({ hasText: /producto/ });

const tabTo = async (page: Page, target: Locator) => {
  for (let step = 0; step < 60; step++) {
    await page.keyboard.press('Tab');
    if (await target.evaluate((element) => element === document.activeElement)) break;
  }
  await expect(target).toBeFocused();
};

for (const width of [360, 1280]) {
  for (const path of LISTS) {
    test(`AC21 ${path} with the filters open passes the audit at ${width} px`, async ({ page }) => {
      await open(page, path, width);
      const favorites = filtersDialog(page).getByRole('button', { name: 'Favoritos', exact: true });
      await openFilters(page);
      await audit(page, width);
      await favorites.click();
      await closeFilters(page);
      await search(page).fill('nada');
      await expect(count(page)).toHaveText(/^\s*0 de /);
      await audit(page, width);
      await openFilters(page);
      await expect(favorites).toHaveAttribute('aria-pressed', 'true');
      await audit(page, width);
    });
  }
}

for (const path of LISTS) {
  test(`AC20 searches, sorts, filters and clears with the keyboard on ${path}`, async ({
    page,
  }) => {
    await open(page, path);
    const total = (await count(page).innerText()).trim();
    await tabTo(page, search(page));
    await page.keyboard.type('etb 9');
    await expect(count(page)).toHaveText(/^\s*1 de /);
    await expect(search(page)).toBeFocused();
    await page.keyboard.press('Tab');
    const clearSearch = main(page).getByRole('button', { name: 'Vaciar búsqueda' });
    await expect(clearSearch).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(search(page)).toBeFocused();
    await expect(count(page)).toHaveText(total);
    await page.keyboard.press('Tab');
    const sort = main(page).getByRole('combobox', { name: 'Ordenar' });
    await expect(sort).toBeFocused();
    await page.keyboard.press('n');
    await expect(sort).toHaveValue('name');
    await page.keyboard.press('Tab');
    await expect(filtersToggle(page)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(filtersDialog(page)).toBeVisible();
    const state = filtersDialog(page).locator('summary').filter({ hasText: 'Estado' });
    await tabTo(page, state);
    await page.keyboard.press('Enter');
    const favorites = filtersDialog(page)
      .getByRole('group', { name: 'Estado' })
      .getByRole('button', { name: 'Favoritos', exact: true });
    await page.keyboard.press('Tab');
    await expect(favorites).toBeFocused();
    await expect(favorites).toHaveAttribute('aria-pressed', 'false');
    await page.keyboard.press('Space');
    await expect(favorites).toHaveAttribute('aria-pressed', 'true');
    await expect(count(page)).toHaveText(/ de /);
    await expect(favorites).toBeFocused();
    const clear = filtersDialog(page).getByRole('button', { name: 'Quitar filtros' });
    await tabTo(page, clear);
    await page.keyboard.press('Enter');
    await expect(count(page)).toHaveText(total);
    await expect(favorites).toHaveAttribute('aria-pressed', 'false');
    await page.keyboard.press('Escape');
    await expect(filtersDialog(page)).toBeHidden();
    await expect(filtersToggle(page)).toBeFocused();
  });
}

test('AC20 every filter has a name and says whether it is pressed', async ({ page }) => {
  await open(page, POKEMON_30);
  await openFilters(page);
  const options = filtersDialog(page)
    .getByRole('group', { name: /^(Estado|Idioma|Sobres|Extras)$/ })
    .getByRole('button');
  expect(await options.count()).toBeGreaterThan(6);
  for (const option of await options.all()) {
    await expect(option).toHaveAccessibleName(/\S/);
    await expect(option).toHaveAttribute('aria-pressed', 'false');
  }
});
