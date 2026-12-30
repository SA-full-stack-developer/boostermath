import { Locator, Page, expect } from '@playwright/test';
import { CATALOG_PAGE, LIBRARY_KEY, SEED, open, openSeeded, test } from './support/backup';
import { chosenGame } from './support/home';
import { breakStorage, button, dialog, heading } from './support/own-list';
import { openRates, openTools } from './support/nav';

const CONFIRMATIONS = [
  'Guardado',
  'Borrado',
  'Oculto',
  'Restaurado',
  'Saved',
  'Deleted',
  'Hidden',
  'Restored',
];
const SAVE_FAILED = 'No se ha podido guardar.';

interface Heard {
  text: string;
  isInDialog: boolean;
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript((words) => {
    const heard: Heard[] = [];
    Object.assign(window, { heard });
    new MutationObserver((mutations) => {
      const regions = new Set(
        mutations.map(({ target }) =>
          (target instanceof Element ? target : target.parentElement)?.closest('[role="status"]'),
        ),
      );
      for (const region of regions) {
        const text = region?.textContent?.trim() ?? '';
        if (words.includes(text)) heard.push({ text, isInDialog: !!region?.closest('dialog') });
      }
    }).observe(document, { subtree: true, childList: true, characterData: true });
  }, CONFIRMATIONS);
});

const settle = (page: Page) => page.evaluate(() => new Promise((done) => setTimeout(done, 300)));
const heard = (page: Page, isInDialog = false) =>
  page.evaluate(
    (inside) =>
      (window as unknown as { heard: Heard[] }).heard
        .filter((entry) => entry.isInDialog === inside)
        .map(({ text }) => text),
    isInDialog,
  );
const expectExactly = async (page: Page, texts: string[], isInDialog = false) => {
  await expect.poll(() => heard(page, isInDialog)).toEqual(texts);
  await settle(page);
  expect(await heard(page, isInDialog)).toEqual(texts);
};
const expectHeard = async (page: Page, texts: string[]) => {
  await expectExactly(page, texts);
  for (const text of texts) await expect(page.getByRole('main')).not.toContainText(text);
};
const expectHidden = async (region: Locator) =>
  expect((await region.boundingBox())?.width).toBeLessThanOrEqual(1);
const confirm = async (page: Page, opener: string, name: string) => {
  await button(page, opener).click();
  await dialog(page).getByRole('button', { name, exact: true }).click();
  await expect(dialog(page)).toHaveCount(0);
};
const addSite = async (
  page: Page,
  url: string,
  [link, add, save] = ['Enlace', 'Añadir', 'Guardar'],
) => {
  await button(page, add).click();
  await page.getByRole('textbox', { name: link, exact: true }).fill(url);
  await button(page, save).click();
  await expect(
    page
      .getByRole('main')
      .getByRole('listitem')
      .filter({ hasText: new URL(url).hostname }),
  ).toBeVisible();
};

test('AC6 announces a saved form without showing anything', async ({ page }) => {
  await open(page, '/');
  await button(page, 'Nuevo juego').click();
  await dialog(page).getByRole('textbox', { name: 'Nombre' }).fill('Lorcana');
  await button(page, 'Guardar').click();
  await expect(chosenGame(page)).toContainText('Lorcana');
  await expectHeard(page, ['Guardado']);
  await expectHidden(page.getByRole('status').filter({ hasText: 'Guardado' }));
});

test('AC6 announces a saved product inside the first finding dialog', async ({ page }) => {
  await open(page, CATALOG_PAGE);
  await button(page, 'Añadir producto').click();
  await dialog(page).getByRole('textbox', { name: 'Nombre', exact: true }).fill('Caja propia');
  await dialog(page).getByRole('textbox', { name: 'Sobres', exact: true }).fill('10');
  await button(page, 'Guardar').click();
  const next = page.getByRole('dialog', { name: 'Añadir su primer hallazgo' });
  await expect(next.getByRole('status')).toHaveText('Guardado');
  await expectExactly(page, ['Guardado'], true);
  await expectHidden(next.getByRole('status'));
});

test('AC6 announces a deleted game', async ({ page }) => {
  await openSeeded(page, '/?juego=mio');
  await confirm(page, 'Borrar juego', 'Borrar');
  await expect(heading(page)).toHaveText('BoosterMath');
  await expectHeard(page, ['Borrado']);
});

test('AC6 announces a hidden game and then the restored one', async ({ page }) => {
  await openSeeded(page, '/?juego=pokemon', { [LIBRARY_KEY]: SEED[LIBRARY_KEY] });
  await confirm(page, 'Ocultar juego', 'Ocultar');
  await expectHeard(page, ['Oculto']);
  await button(page, 'Mostrar juegos ocultos (1)').click();
  await expectHeard(page, ['Oculto', 'Restaurado']);
});

test('AC6 announces the same action again when it is repeated', async ({ page }) => {
  await open(page, '/news');
  await addSite(page, 'https://one.test/');
  await expectHeard(page, ['Guardado']);
  await addSite(page, 'https://two.test/');
  await expectHeard(page, ['Guardado', 'Guardado']);
});

test('AC6 announces a saved exchange rate on the tools page', async ({ page }) => {
  await open(page, '/');
  await openTools(page);
  await openRates(page);
  const tools = page.getByRole('main');
  const rate = tools.getByRole('textbox', { name: 'CNY', exact: true });
  await rate.fill('9');
  await rate.press('Enter');
  const region = page.getByRole('status').filter({ hasText: 'Guardado' });
  await expect(region).toHaveCount(1);
  await expectExactly(page, ['Guardado'], false);
  await expectHidden(region);
});

test('AC6 announces in English', async ({ page }) => {
  await openSeeded(page, '/news', { 'boostermath.v2.language': 'en' });
  await addSite(page, 'https://one.test/', ['Link', 'Add', 'Save']);
  await expectHeard(page, ['Saved']);
});

test('AC7 announces the error and no confirmation when adding fails', async ({ page }) => {
  await open(page, '/news');
  await breakStorage(page);
  await button(page, 'Añadir').click();
  await page.getByRole('textbox', { name: 'Enlace', exact: true }).fill('https://one.test/');
  await button(page, 'Guardar').click();
  await expect(page.getByRole('status').filter({ hasText: SAVE_FAILED })).toBeVisible();
  await settle(page);
  expect(await heard(page)).toEqual([]);
  expect(await heard(page, true)).toEqual([]);
});

test('AC7 announces the error and no confirmation when hiding fails', async ({ page }) => {
  await openSeeded(page, '/?juego=pokemon', { [LIBRARY_KEY]: SEED[LIBRARY_KEY] });
  await breakStorage(page);
  await confirm(page, 'Ocultar juego', 'Ocultar');
  await expect(page.getByRole('status').filter({ hasText: SAVE_FAILED })).toBeVisible();
  await settle(page);
  expect(await heard(page)).toEqual([]);
  expect(await heard(page, true)).toEqual([]);
});
