import { cp, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test as base } from '@playwright/test';

const test = base.extend<object, { site: string }>({
  site: [
    async ({ browserName }, use) => {
      const { prepareRelease } = await import('../tools/prepare-release.mjs');
      const { createPreviewServer } = await import('../tools/preview-server.mjs');
      const folder = await mkdtemp(join(tmpdir(), `pwa-routes-${browserName}-`));
      await cp('dist/boostermath/browser', folder, { recursive: true });
      await rm(join(folder, '404.html'), { force: true });
      prepareRelease(folder);
      const server = createPreviewServer({ root: folder, fallback: '404.html' });
      await new Promise<void>((resolve) => server.listen(0, 'localhost', resolve));
      const address = server.address();
      await use(`http://localhost:${typeof address === 'object' ? address?.port : address}`);
      server.close();
      server.closeAllConnections();
      await rm(folder, { recursive: true, force: true });
    },
    { scope: 'worker' },
  ],
});

const PRERENDERED = [
  ['/', 'BoosterMath'],
  ['/juegos/pokemon/30-aniversario', 'Celebración 30.º Aniversario'],
  ['/glosario', 'Glosario'],
  ['/faq', 'Preguntas frecuentes'],
  ['/metodologia', 'Cómo se calcula el precio por sobre'],
  ['/sobre', 'Sobre BoosterMath'],
  ['/aviso-legal', 'Aviso legal'],
  ['/privacidad', 'Privacidad'],
  ['/cookies', 'Cookies y almacenamiento local'],
  ['/condiciones', 'Condiciones de uso'],
] as const;

const CLIENT = [
  ['/favorites', 'Favoritos'],
  ['/wishlist', 'Wishlist'],
  ['/obtained', 'Obtenidos'],
  ['/calendar', 'Calendario'],
  ['/news', 'Noticias'],
  ['/data', 'Datos'],
  ['/tools', 'Herramientas'],
  ['/direccion-inexistente', 'Página no encontrada'],
] as const;

for (const [status, routes] of [
  [200, PRERENDERED],
  [404, CLIENT],
] as const) {
  for (const [path, title] of routes) {
    test(`[pwa-release] AC11 opens ${path} directly in the published build`, async ({
      page,
      site,
    }) => {
      const response = await page.goto(`${site}${path}`);
      expect(response?.status()).toBe(status);
      await expect(page.getByRole('heading', { level: 1 })).toContainText(title);
    });
  }
}

test('[pwa-release] AC11 opens the address of a game directly', async ({ page, site }) => {
  await page.goto(`${site}/juegos/pokemon`);
  await expect(page).toHaveURL(`${site}/?juego=pokemon`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('BoosterMath');
});
