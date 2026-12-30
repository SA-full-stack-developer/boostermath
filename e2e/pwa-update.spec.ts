import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { BrowserContext, Page, expect } from '@playwright/test';
import { FIRST } from './support/packs';
import { cardDialog, flipCard, openFindings, productCard, unflipCard } from './support/card';
import { gamePicker, packLink } from './support/home';
import { navLink } from './support/nav';
import { cut, openPack } from './support/opening';
import { cutNetwork, test as base, waitForOfflineReady } from './support/pwa';
import { buildNextVersion } from './support/pwa-version';

const EXPANSION = '/juegos/pokemon/30-aniversario/';
const PRODUCT = 'Blíster 2 sobres (Knock Out)';
const SECOND = 'Minilata 2 sobres';
const OLD_PRICE = '15,99';
const NEW_PRICE = '27,43';
const LEGACY = {
  'boostermath.v1.meta': JSON.stringify({
    games: [{ id: 'pokemon', name: 'Pokémon', icon: '🔥' }],
    custom: [
      { id: 'heredada', name: 'Colección heredada', game: 'pokemon', csv: 'Caja heredada;9;42' },
    ],
  }),
};

const test = base.extend<{ nextVersion: string }>({
  nextVersion: async ({ server }, use) => {
    const folder = await mkdtemp(join(tmpdir(), 'pwa-next-'));
    buildNextVersion(folder);
    await use(folder);
    server.setRoot('dist/boostermath/browser');
    await rm(folder, { recursive: true, force: true });
  },
});

const visit = async (context: BrowserContext, path: string) => {
  const page = await context.newPage();
  await page.goto(path);
  return page;
};

const install = async (context: BrowserContext) => {
  const page = await visit(context, '/');
  await waitForOfflineReady(page);
  return page;
};

const saveFinding = async (page: Page, store: string) => {
  await openFindings(page, PRODUCT, 0);
  const dialog = cardDialog(page, PRODUCT);
  await dialog.getByRole('textbox', { name: 'Tienda', exact: true }).fill(store);
  await dialog.getByRole('textbox', { name: 'Precio (€)', exact: true }).fill('12');
  await dialog.getByRole('button', { name: 'Guardar' }).click();
  await expect(dialog).toHaveCount(0);
};

const watchNotices = (page: Page) =>
  page.evaluateHandle(() => {
    const read = () =>
      [...document.querySelectorAll('[role="status"], [role="alert"]')]
        .map((region) => region.textContent?.trim() ?? '')
        .filter(Boolean);
    const before = new Set(read());
    const shown: string[] = [];
    new MutationObserver(() =>
      shown.push(...read().filter((text) => !before.has(text) && !shown.includes(text))),
    ).observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
    });
    return shown;
  });

const newFooterLink = (page: Page) =>
  page.getByRole('contentinfo').getByRole('link', { name: 'Glosario nuevo' });

test('[pwa-release] AC5 keeps the open version untouched and shows the next one on reopening', async ({
  context,
  server,
  nextVersion,
}) => {
  const page = await install(context);
  await openPack(page, packLink(page, FIRST));
  await cut(page);
  await saveFinding(page, 'Tienda de antes');
  await openFindings(page, SECOND, 0);
  const store = cardDialog(page, SECOND).getByRole('textbox', { name: 'Tienda', exact: true });
  await store.fill('A medio escribir');
  await page.evaluate(() => Object.assign(window, { isSameDocument: true }));

  const notices = await watchNotices(page);

  server.setRoot(nextVersion);
  const trigger = await visit(context, '/');
  await waitForOfflineReady(trigger);
  await trigger.close();

  await expect(store).toHaveValue('A medio escribir');
  expect(await page.evaluate(() => 'isSameDocument' in window)).toBe(true);
  await expect(page.getByRole('alertdialog')).toHaveCount(0);
  expect(await notices.jsonValue()).toEqual([]);
  await expect(newFooterLink(page)).toHaveCount(0);
  await page.keyboard.press('Escape');
  await (await navLink(page, 'Calendario')).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Calendario' })).toBeVisible();

  await page.close();
  const reopened = await visit(context, EXPANSION);
  await expect(newFooterLink(reopened)).toBeVisible();
  await openFindings(reopened, PRODUCT, 1);
  await expect(cardDialog(reopened, PRODUCT)).toContainText('Tienda de antes');
});

test('[pwa-release] AC7 brings the new data of a page drawn in the browser on the first reopening', async ({
  context,
  server,
  nextVersion,
}) => {
  await (await install(context)).close();
  server.setRoot(nextVersion);
  const page = await visit(context, '/news');
  await expect(page.getByRole('link', { name: /^Stock TCG nuevo/ })).toBeVisible();
});

test('[pwa-release] AC7 shows no old price of a public page after closing and reopening', async ({
  context,
  server,
  nextVersion,
}) => {
  const first = await install(context);
  await first.goto(EXPANSION);
  await expect(productCard(first, PRODUCT)).toContainText(OLD_PRICE);
  await first.close();

  server.setRoot(nextVersion);
  await (await visit(context, EXPANSION)).close();
  const page = await visit(context, EXPANSION);
  await flipCard(page, PRODUCT);
  await unflipCard(page, PRODUCT);
  await expect(productCard(page, PRODUCT)).toContainText(NEW_PRICE);
  await expect(page.getByText(OLD_PRICE)).toHaveCount(0);
  await expect(newFooterLink(page)).toBeVisible();
});

test('[pwa-release] AC7 asks the network again only for what the page does not already carry', async ({
  context,
  server,
}) => {
  await (await install(context)).close();
  const asked: string[] = [];
  server.on('request', ({ url = '', headers }) => {
    if (url.startsWith('/data/') && 'ngsw-bypass' in headers) asked.push(url);
  });

  const published = await visit(context, EXPANSION);
  await expect(productCard(published, PRODUCT)).toContainText(OLD_PRICE);
  expect(asked).toEqual([]);

  await visit(context, '/news');
  await expect.poll(() => asked).toContain('/data/noticias.json');
});

test('[pwa-release] AC6 replaces the installed old app and keeps its data', async ({
  context,
  server,
}) => {
  server.setRoot('old');
  const legacy = await visit(context, '/');
  await legacy.waitForFunction(() => !!navigator.serviceWorker.controller);
  await legacy.evaluate((data) => {
    for (const [key, value] of Object.entries(data)) localStorage.setItem(key, value);
  }, LEGACY);
  await legacy.reload();
  await expect(gamePicker(legacy)).toHaveCount(0);
  const readMeta = (page: Page) => page.evaluate(() => localStorage.getItem('boostermath.v1.meta'));
  const kept = await readMeta(legacy);
  await legacy.close();

  server.setRoot('dist/boostermath/browser');
  await (await visit(context, '/')).close();
  const page = await visit(context, '/');
  await expect(packLink(page, 'Colección heredada')).toBeVisible();
  expect(await readMeta(page)).toBe(kept);
  expect(kept).toContain('Caja heredada;9;42');
  await page.close();

  let reopened = await visit(context, '/');
  await expect(async () => {
    await reopened.close();
    reopened = await visit(context, '/');
    expect(await reopened.evaluate(() => navigator.serviceWorker.controller?.scriptURL)).toMatch(
      /\/ngsw-worker\.js$/,
    );
  }).toPass({ timeout: 15_000, intervals: [1000] });
  await waitForOfflineReady(reopened);
  await cutNetwork(context, server);
  await reopened.reload();
  await expect(packLink(reopened, 'Colección heredada')).toBeVisible();
});
