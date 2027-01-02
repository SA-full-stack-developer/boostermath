import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { BrowserContext, Page, test as base, chromium, expect } from '@playwright/test';

interface Manifest {
  assetGroups: { urls: string[] }[];
}

type PreviewServer = ReturnType<
  (typeof import('../../tools/preview-server.mjs'))['createPreviewServer']
>;

export const test = base.extend<{ server: PreviewServer }>({
  server: async ({ baseURL }, use) => {
    const { createPreviewServer } = await import('../../tools/preview-server.mjs');
    const server = createPreviewServer();
    const { hostname } = new URL(String(baseURL));
    await new Promise<void>((resolve) => server.listen(0, hostname, resolve));
    await use(server);
    server.close();
    server.closeAllConnections();
  },
  context: async ({ server, headless }, use) => {
    const address = server.address();
    const profile = await mkdtemp(join(tmpdir(), 'pwa-'));
    const context = await chromium.launchPersistentContext(profile, {
      baseURL: `http://localhost:${typeof address === 'object' ? address?.port : address}`,
      headless,
      serviceWorkers: 'allow',
    });
    await use(context);
    await context.close();
    await rm(profile, { recursive: true, force: true });
  },
});

export const cutNetwork = async (context: BrowserContext, server: PreviewServer) => {
  server.close();
  server.closeAllConnections();
  await context.setOffline(true);
};

export const offlineFiles = async (page: Page) => {
  const manifest: Manifest = await (await page.request.get('ngsw.json')).json();
  return manifest.assetGroups.flatMap(({ urls }) => urls);
};

export const waitForOfflineReady = async (page: Page) => {
  const files = await offlineFiles(page);
  await expect
    .poll(
      () =>
        page.evaluate(async (urls) => {
          if (!navigator.serviceWorker.controller) return urls.length;
          const found = await Promise.all(urls.map((url) => caches.match(url)));
          return found.filter((response) => !response).length;
        }, files),
      { timeout: 20_000 },
    )
    .toBe(0);
};
