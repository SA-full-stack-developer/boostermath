import { Page, expect } from '@playwright/test';
import { FIRST } from './support/packs';
import { cardDialog, openFindings, productCard } from './support/card';
import { gamePicker, packLink, packLinks } from './support/home';
import { cut, openPack } from './support/opening';
import { cutNetwork, offlineFiles, test, waitForOfflineReady } from './support/pwa';

const EXPANSION = /\/juegos\/pokemon\/30-aniversario\/?$/;
const PRODUCT = 'ETB 9 sobres';
const LOOK = [
  '/favicon.ico',
  '/fonts/barlow-condensed-800.woff2',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/logo-header-1x.png',
  '/logo-header-2x.png',
  '/booster.webp',
  '/card-back.webp',
  '/brand-ghost.webp',
  '/brand-ghost-angry.webp',
  '/brand-ghost-asleep.webp',
  '/brand-ghost-surprised.webp',
  '/brand-ghost-wink.webp',
];

const visitOnce = async (page: Page) => {
  await page.goto('/');
  await waitForOfflineReady(page);
};

const openExpansion = async (page: Page) => {
  await openPack(page, packLink(page, FIRST));
  await cut(page);
  await expect(page).toHaveURL(EXPANSION);
};

const expectProducts = async (page: Page) => {
  const card = productCard(page, PRODUCT);
  await expect(card).toContainText(/\d+,\d{2} €/);
  await card.scrollIntoViewIfNeeded();
  await expect(card.getByText('Sin imagen')).toBeVisible();
};

test('[pwa-release] AC1 AC15 Chromium finds no obstacle to install the local build', async ({
  page,
  context,
}) => {
  await visitOnce(page);
  const session = await context.newCDPSession(page);
  const { url, data, errors } = await session.send('Page.getAppManifest');
  expect(url).toMatch(/\/manifest\.webmanifest$/);
  const { name, icons } = JSON.parse(data || '{}');
  expect(name).toBe('BoosterMath');
  expect(icons).not.toHaveLength(0);
  expect(errors).toEqual([]);
  const { installabilityErrors } = await session.send('Page.getInstallabilityErrors');
  expect(installabilityErrors).toEqual([]);
});

test('[pwa-release] AC2 AC3 saves the catalog and no other page ahead of time', async ({
  page,
}) => {
  await page.goto('/');
  const files = await offlineFiles(page);
  expect(files.filter((file) => file.endsWith('.html'))).toEqual(['/index.csr.html']);
  expect(files.filter((file) => /\/(share|logo)\.png$/.test(file))).toEqual([]);
  expect(files.filter((file) => file.startsWith('/data/'))).toContain('/data/30-aniversario.json');
});

test('[pwa-release] AC2 AC15 reloads the home with its games without network', async ({
  page,
  context,
  server,
}) => {
  await visitOnce(page);
  await cutNetwork(context, server);
  await page.reload();
  await expect(gamePicker(page).getByRole('button', { name: 'Pokémon' })).toBeVisible();
  await expect(packLinks(page).first()).toBeVisible();
});

test('[pwa-release] AC3 shows a cover of the first visit without network', async ({
  page,
  context,
  server,
}) => {
  await visitOnce(page);
  const session = await context.newCDPSession(page);
  await session.send('Network.clearBrowserCache');
  await cutNetwork(context, server);
  await page.reload();
  await packLink(page, FIRST).scrollIntoViewIfNeeded();
  const cover = packLink(page, FIRST).locator('img.picture__image');
  await expect(cover).toHaveJSProperty('complete', true);
  await expect(cover).not.toHaveJSProperty('naturalWidth', 0);
});

test('[pwa-release] AC2 AC3 serves its font, logo, pictures and icons without network', async ({
  page,
  context,
  server,
}) => {
  await visitOnce(page);
  const session = await context.newCDPSession(page);
  await session.send('Network.clearBrowserCache');
  await cutNetwork(context, server);
  await page.reload();
  const missing = await page.evaluate(async (files) => {
    const served = await Promise.all(
      files.map((file) =>
        fetch(file).then(
          (response) => response.ok,
          () => false,
        ),
      ),
    );
    return files.filter((_, index) => !served[index]);
  }, LOOK);
  expect(missing).toEqual([]);
});

test('[pwa-release] AC3 opens an unvisited expansion with its prices without network', async ({
  page,
  context,
  server,
}) => {
  await visitOnce(page);
  await cutNetwork(context, server);
  await page.reload();
  await openExpansion(page);
  await expectProducts(page);
  await page.reload();
  await expectProducts(page);
});

test('[pwa-release] AC4 keeps a finding saved without network after reloading', async ({
  page,
  context,
  server,
}) => {
  await visitOnce(page);
  await cutNetwork(context, server);
  await page.reload();
  await openExpansion(page);
  await openFindings(page, PRODUCT, 0);
  const dialog = cardDialog(page, PRODUCT);
  await dialog.getByRole('textbox', { name: 'Tienda', exact: true }).fill('Tienda sin red');
  await dialog.getByRole('textbox', { name: 'Precio (€)', exact: true }).fill('42');
  await dialog.getByRole('button', { name: 'Guardar' }).click();
  await expect(dialog).toHaveCount(0);
  await page.reload();
  await openFindings(page, PRODUCT, 1);
  await expect(dialog).toContainText('Tienda sin red');
});
