import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const LOGO_SIZE = { width: 395, height: 512 };
const SHARE_SIZE = { width: 1200, height: 630 };

const resolve = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const image = (path) => `data:image/png;base64,${readFileSync(resolve(path)).toString('base64')}`;
const logoTag = (path) =>
  `<img src="${image(path)}" width="${LOGO_SIZE.width}" height="${LOGO_SIZE.height}" alt="">`;

const tokens = readFileSync(resolve('src/app/shared/styles/_tokens.scss'), 'utf8');
const browser = await chromium.launch();

const capture = async (path, size, body, options) => {
  const page = await browser.newPage({ viewport: size });
  await page.setContent(
    `<!doctype html><style>${tokens} body { margin: 0; } img { display: block; }</style>${body}`,
  );
  await page.screenshot({ path: resolve(path), ...options });
  await page.close();
};

await capture('public/logo.png', LOGO_SIZE, logoTag('old/assets/logo.png'), {
  omitBackground: true,
});
await capture(
  'public/share.png',
  SHARE_SIZE,
  `<main style="display: flex; align-items: center; justify-content: center; gap: var(--space-large);
    height: 100vh; background: var(--color-background); color: var(--color-text);
    font: var(--font-weight-bold) 6rem var(--font-family)">
    ${logoTag('public/logo.png')}BoosterMath
  </main>`,
);
await browser.close();
