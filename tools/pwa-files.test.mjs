import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createPreviewServer } from './preview-server.mjs';

const at = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const read = (path) => readFileSync(at(path), 'utf8');
const json = (path) => JSON.parse(read(path));

const pngSize = (path) => {
  const bytes = readFileSync(at(path));
  assert.equal(bytes.subarray(1, 4).toString(), 'PNG');
  return `${bytes.readUInt32BE(16)}x${bytes.readUInt32BE(20)}`;
};

test('[pwa-release] AC1 the manifest describes an installable BoosterMath', () => {
  const { icons, ...manifest } = json('public/manifest.webmanifest');
  assert.deepEqual(manifest, {
    name: 'BoosterMath',
    short_name: 'BoosterMath',
    description: 'Calculadora de precio por sobre de cartas TCG',
    id: '/',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    lang: 'es',
    background_color: '#08130c',
    theme_color: '#08130c',
  });
  assert.deepEqual(
    icons.map(({ sizes, purpose }) => `${sizes} ${purpose}`),
    ['192x192 any', '512x512 any', '512x512 maskable'],
  );
});

test('[pwa-release] AC1 the icons have the declared size and are the ones of the old app', () => {
  for (const { src, sizes } of json('public/manifest.webmanifest').icons) {
    assert.equal(pngSize(`public/${src}`), sizes);
    assert.deepEqual(
      readFileSync(at(`public/${src}`)),
      readFileSync(at(`old/assets/${src.split('/').pop()}`)),
    );
  }
});

test('[pwa-release] AC1 the page links the manifest and the Apple icon', () => {
  const html = read('src/index.html');
  assert.match(html, /<link rel="manifest" href="manifest\.webmanifest" \/>/);
  assert.match(html, /<link rel="apple-touch-icon" href="icons\/icon-192\.png" \/>/);
});

test('[pwa-release] AC15 only the production build carries the service worker', () => {
  const { options, configurations } = json('angular.json').projects.boostermath.architect.build;
  assert.equal(configurations.production.serviceWorker, 'ngsw-config.json');
  assert.deepEqual(configurations.production.index, {
    input: 'src/index.html',
    preloadInitial: true,
  });
  assert.equal(options.serviceWorker, undefined);
  assert.equal(configurations.development.serviceWorker, undefined);
});

test('[pwa-release] AC15 the service worker asks the network first for pages and images', () => {
  const config = json('ngsw-config.json');
  assert.equal(config.index, '/index.csr.html');
  assert.equal(config.navigationRequestStrategy, 'freshness');
  assert.deepEqual(
    config.assetGroups.map(({ name, installMode }) => `${name} ${installMode}`),
    ['app prefetch', 'catalog prefetch', 'covers prefetch'],
  );
  assert.deepEqual(config.dataGroups, [
    {
      name: 'images',
      urls: ['/assets/**'],
      cacheConfig: { strategy: 'freshness', timeout: '3s', maxAge: '30d', maxSize: 200 },
    },
  ]);
});

test('[pwa-release] AC3 the service worker saves every cover ahead of time', () => {
  const covers = json('ngsw-config.json').assetGroups.find(({ name }) => name === 'covers');
  assert.deepEqual(covers?.resources.files, ['/assets/juegos/**', '/assets/expansiones/**']);
});

const buildOf = (folder, name) => {
  const root = join(folder, name);
  mkdirSync(root);
  writeFileSync(join(root, 'index.csr.html'), `shell of ${name}`);
  writeFileSync(join(root, 'manifest.webmanifest'), '{}');
  writeFileSync(join(root, 'font.woff2'), 'font');
  return root;
};

test('[pwa-release] AC15 the local server serves a build and can change to another', async () => {
  const folder = mkdtempSync(join(tmpdir(), 'preview-'));
  const server = createPreviewServer({ root: buildOf(folder, 'one') });
  try {
    await new Promise((resolve) => server.listen(0, 'localhost', resolve));
    const get = (path) => fetch(`http://localhost:${server.address().port}${path}`);
    const manifest = await get('/manifest.webmanifest');
    assert.equal(manifest.headers.get('content-type'), 'application/manifest+json');
    assert.equal((await get('/font.woff2')).headers.get('content-type'), 'font/woff2');
    const missing = await get('/calendario');
    assert.equal(missing.status, 404);
    assert.equal(await missing.text(), 'shell of one');
    server.setRoot(buildOf(folder, 'two'));
    assert.equal(await (await get('/calendario')).text(), 'shell of two');
  } finally {
    server.close();
    server.closeAllConnections();
    rmSync(folder, { recursive: true, force: true });
  }
});

test('[pwa-release] AC6 the local server answers 404 when the build has no fallback page', async () => {
  const root = mkdtempSync(join(tmpdir(), 'preview-'));
  writeFileSync(join(root, 'index.html'), 'old app');
  const server = createPreviewServer({ root });
  try {
    await new Promise((resolve) => server.listen(0, 'localhost', resolve));
    const get = (path) => fetch(`http://localhost:${server.address().port}${path}`);
    assert.equal((await get('/ngsw.json')).status, 404);
    assert.equal(await (await get('/')).text(), 'old app');
  } finally {
    server.close();
    server.closeAllConnections();
    rmSync(root, { recursive: true, force: true });
  }
});
