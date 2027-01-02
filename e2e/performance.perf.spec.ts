import { Page, expect } from '@playwright/test';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { CATALOG_PAGE, open, test } from './support/backup';
import { flipCard, unflipCard } from './support/card';
import { packLink, packLinks } from './support/home';
import { closeMore, openMore } from './support/nav';
import { cardAnimations, deals, packButton, recordAnimations } from './support/opening';
import { heading } from './support/own-list';
import { FIRST, FIRST_FULL } from './support/packs';

const REPORT = 'test-results/perf.json';
const MAX_LCP = 2500;
const MAX_CLS = 0.1;
const MAX_INP = 200;
const MAX_HOME_LCP = 1332;
const MAX_PACK_BYTES = 153_600;
const PAGES = ['/', '/metodologia/'];
const MARGIN = 100;
const LCP_LIMITS: Record<string, number> = {
  '/': MAX_HOME_LCP,
  [CATALOG_PAGE]: Math.min(MAX_LCP, 548 + MARGIN),
  '/tools': Math.min(MAX_LCP, 444 + MARGIN),
};

test.use({
  viewport: { width: 412, height: 823 },
  deviceScaleFactor: 1.75,
  isMobile: true,
  hasTouch: true,
});

const openAndCloseMore = async (page: Page) => {
  await openMore(page);
  await closeMore(page);
};

const measure = async (page: Page, path: string, interact = openAndCloseMore) => {
  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await session.send('Network.enable');
  await session.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: 1_600_000 / 8,
    uploadThroughput: 750_000 / 8,
  });
  await page.addInitScript(() => {
    const vitals = { lcp: 0, cls: 0, inp: 0 };
    Object.assign(window, { vitals });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) vitals.lcp = entry.startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const shift = entry as PerformanceEntry & { value: number; hadRecentInput: boolean };
        if (!shift.hadRecentInput) vitals.cls += shift.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
    const options: PerformanceObserverInit & { durationThreshold: number } = {
      type: 'event',
      durationThreshold: 16,
      buffered: true,
    };
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const interaction = entry as PerformanceEntry & { interactionId: number };
        if (interaction.interactionId) vitals.inp = Math.max(vitals.inp, entry.duration);
      }
    }).observe(options);
  });
  await page.goto(path, { waitUntil: 'load' });
  await page.waitForTimeout(1000);
  await interact(page);
  await page.waitForTimeout(500);
  return page.evaluate(() => ({
    ...(window as unknown as { vitals: { lcp: number; cls: number; inp: number } }).vitals,
    load: performance.getEntriesByType('navigation')[0].duration,
  }));
};

const report = (path: string, vitals: object) => {
  const previous = existsSync(REPORT) ? JSON.parse(readFileSync(REPORT, 'utf8')) : {};
  mkdirSync('test-results', { recursive: true });
  writeFileSync(REPORT, JSON.stringify({ ...previous, [path]: vitals }, null, 2));
};

const loadsFast =
  (path: string) =>
  async ({ page }: { page: Page }) => {
    const vitals = await measure(page, path);
    report(path, vitals);
    expect(vitals.lcp).toBeGreaterThan(0);
    expect.soft(vitals.lcp, 'LCP in ms').toBeLessThanOrEqual(LCP_LIMITS[path] ?? MAX_LCP);
    expect.soft(vitals.cls, 'CLS').toBeLessThanOrEqual(MAX_CLS);
    expect.soft(vitals.inp, 'INP in ms').toBeLessThanOrEqual(MAX_INP);
  };

for (const path of PAGES) {
  test(`loads ${path} fast and without shifting on a phone`, loadsFast(path));
}

test(
  '[perf-movil] AC3 loads an expansion fast and without shifting on a phone',
  loadsFast(CATALOG_PAGE),
);

test('[perf-movil] AC2 loads /tools fast and without shifting on a phone', loadsFast('/tools'));

const typeInto = async (page: Page, name: string, text: string) => {
  const field = page.getByRole('textbox', { name, exact: true });
  await field.tap();
  await field.selectText();
  await page.keyboard.type(text, { delay: 30 });
};

test('answers typing in the new product window on a phone', async ({ page }) => {
  const vitals = await measure(page, CATALOG_PAGE, async (target) => {
    await target.getByRole('button', { name: 'Añadir producto', exact: true }).tap();
    await typeInto(target, 'Nombre', 'Caja de prueba');
    await typeInto(target, 'Sobres', '9');
    await typeInto(target, 'PVP', '54');
    await expect(target.getByRole('dialog').getByTestId('product-preview')).toContainText('Compra');
  });
  report(`${CATALOG_PAGE}#product-form`, vitals);
  expect(vitals.inp).toBeGreaterThan(0);
  expect.soft(vitals.cls, 'CLS').toBeLessThanOrEqual(MAX_CLS);
  expect.soft(vitals.inp, 'INP in ms').toBeLessThanOrEqual(MAX_INP);
});

test('[perf-movil] AC1 answers typing in the calculator and in its rates on a phone', async ({
  page,
}) => {
  const vitals = await measure(page, '/tools', async (target) => {
    await typeInto(target, 'Sobres', '9');
    await typeInto(target, 'Precio €', '67,50');
    await expect(target.getByRole('status').filter({ hasText: 'Aceptable' })).toBeVisible();
    await typeInto(target, 'CNY', '9');
    await expect(target.getByRole('textbox', { name: 'CNY', exact: true })).toHaveValue('9');
  });
  report('/tools#tool', vitals);
  expect(vitals.inp).toBeGreaterThan(0);
  expect.soft(vitals.cls, 'CLS').toBeLessThanOrEqual(MAX_CLS);
  expect.soft(vitals.inp, 'INP in ms').toBeLessThanOrEqual(MAX_INP);
});

test('[perf-movil] AC4 answers a tap on a product on a phone', async ({ page }) => {
  const vitals = await measure(page, CATALOG_PAGE, async (target) => {
    const title = await target.getByRole('heading', { level: 2 }).first().textContent();
    const name = title?.trim() ?? '';
    await flipCard(target, name);
    await unflipCard(target, name);
  });
  report(`${CATALOG_PAGE}#tap`, vitals);
  expect(vitals.lcp).toBeGreaterThan(0);
  expect(vitals.inp).toBeGreaterThan(0);
  expect.soft(vitals.lcp, 'LCP in ms').toBeLessThanOrEqual(LCP_LIMITS[CATALOG_PAGE]);
  expect.soft(vitals.cls, 'CLS').toBeLessThanOrEqual(MAX_CLS);
  expect.soft(vitals.inp, 'INP in ms').toBeLessThanOrEqual(MAX_INP);
});

test('opens a pack fast and deals without shifting on a phone', async ({ page }) => {
  await recordAnimations(page);
  const vitals = await measure(page, '/', async (target) => {
    await packLink(target, FIRST).tap();
    await packButton(target).tap();
    await expect(heading(target)).toHaveText(FIRST_FULL);
    await expect.poll(() => deals(target)).toBeGreaterThan(0);
    await expect.poll(() => cardAnimations(target)).toBe(0);
  });
  report('/#opening', vitals);
  expect(vitals.lcp).toBeGreaterThan(0);
  expect.soft(vitals.lcp, 'LCP in ms').toBeLessThanOrEqual(MAX_HOME_LCP);
  expect.soft(vitals.cls, 'CLS').toBeLessThanOrEqual(MAX_CLS);
  expect(vitals.inp).toBeGreaterThan(0);
  expect.soft(vitals.inp, 'INP in ms').toBeLessThanOrEqual(MAX_INP);
});

test('notices a slow page whose content jumps', async ({ page }) => {
  await page.route('**/metodologia/', async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    await new Promise((resolve) => setTimeout(resolve, MAX_LCP));
    await route.fulfill({
      response,
      body: body.replace(
        '</body>',
        `<script>addEventListener('load', () => setTimeout(() => {
          const block = document.createElement('div');
          block.style.height = '400px';
          document.body.prepend(block);
        }, 100))</script></body>`,
      ),
    });
  });
  const vitals = await measure(page, '/metodologia/');
  expect(vitals.lcp).toBeGreaterThan(MAX_LCP);
  expect(vitals.cls).toBeGreaterThan(MAX_CLS);
});

test('notices a page that answers a tap slowly', async ({ page }) => {
  await page.addInitScript(() => {
    addEventListener('DOMContentLoaded', () => {
      document.addEventListener('click', () => {
        const end = performance.now() + 400;
        while (performance.now() < end);
      });
    });
  });
  const vitals = await measure(page, '/metodologia/');
  expect(vitals.inp).toBeGreaterThan(MAX_INP);
});

test('serves a light pack picture', async ({ page }) => {
  const [response] = await Promise.all([page.waitForResponse('**/booster.webp'), page.goto('/')]);
  const body = await response.body();
  expect(body.length).toBeLessThanOrEqual(MAX_PACK_BYTES);
  expect(response.headers()['content-type']).toBe('image/webp');
  expect(Number(response.headers()['content-length'])).toBe(body.length);
});

test.describe('on a small phone', () => {
  test.use({ viewport: { width: 360, height: 740 } });

  test('[perf-movil] AC6 asks only for the logos of the packs near the screen', async ({
    page,
  }) => {
    const requested = new Set<string>();
    page.on('request', (request) => {
      const { pathname } = new URL(request.url());
      if (/^\/assets\/expansiones\/.+\.webp$/.test(pathname)) requested.add(pathname);
    });
    await open(page, '/');
    const packLogos = () =>
      packLinks(page).evaluateAll((links) =>
        links.map(
          (link) =>
            link.querySelector('img[src*="assets/expansiones/"]')?.getAttribute('src') ?? null,
        ),
      );
    const titleLogos = await page
      .getByRole('main')
      .getByRole('heading', { level: 3 })
      .getByRole('img')
      .evaluateAll((images) =>
        images.map((image) => new URL((image as HTMLImageElement).src).pathname),
      );
    const expected = await packLinks(page).evaluateAll((links) =>
      Promise.all(
        links.map(async (link) => {
          const id = (link.getAttribute('href') ?? '').split('/').pop();
          const data = await (await fetch(`/data/${id}.json`)).json();
          return (data.logo as string) || null;
        }),
      ),
    );
    expect(expected.filter(Boolean).length).toBeGreaterThan(0);
    expect(await packLogos()).toEqual(expected.map(() => null));
    expect([...requested].filter((path) => !titleLogos.includes(path))).toEqual([]);
    for (const link of await packLinks(page).all()) await link.scrollIntoViewIfNeeded();
    await expect.poll(packLogos).toEqual(expected);
    await expect
      .poll(() => expected.filter((logo) => logo && !requested.has(`/${logo}`)))
      .toEqual([]);
  });
});
