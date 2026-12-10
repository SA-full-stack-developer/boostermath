import { Page, expect, test } from '@playwright/test';

declare global {
  interface Window {
    transitions: Promise<number | 'skipped'>[];
  }
}

const PIXEL = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');

test.beforeEach(({ page }) =>
  page.route(
    (url) => url.hostname !== 'localhost',
    (route) => route.fulfill({ contentType: 'image/gif', body: PIXEL }),
  ),
);

const record = (page: Page) =>
  page.addInitScript(() => {
    window.transitions = [];
    const start = document.startViewTransition.bind(document);
    document.startViewTransition = (update) => {
      const transition = start(update);
      window.transitions.push(
        transition.ready.then(
          () =>
            document
              .getAnimations()
              .filter(({ effect }) =>
                (effect as KeyframeEffect).pseudoElement?.startsWith('::view-transition'),
              ).length,
          () => 'skipped' as const,
        ),
      );
      return transition;
    };
  });
const transitions = (page: Page) => page.evaluate(() => Promise.all(window.transitions));
const heading = (page: Page) => page.getByRole('heading', { level: 1 });
const open = async (page: Page, path: string) => {
  await page.goto(path);
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  await page.waitForLoadState('networkidle');
};
const openGame = async (page: Page) => {
  await page.getByRole('main').getByRole('link', { name: 'Pokémon' }).click();
  await expect(heading(page)).toHaveText('Pokémon');
};

test('fades between pages, but not on the first load', async ({ page }) => {
  await record(page);
  await open(page, '/');
  expect(await transitions(page)).toEqual([]);
  await openGame(page);
  const [animations, ...others] = await transitions(page);
  expect(animations).toBeGreaterThan(0);
  expect(others).toEqual([]);
});

test('does not animate with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await record(page);
  await open(page, '/');
  await openGame(page);
  expect(await transitions(page)).toEqual([0]);
});

test('does not animate when retrying the same page', async ({ page }) => {
  await record(page);
  await page.route('**/data/gem-pack.json', (route) => route.abort());
  await open(page, '/nope');
  await page.unroute('**/data/gem-pack.json');
  const retry = page.getByRole('button', { name: 'Reintentar' });
  await retry.click();
  await expect(retry).toHaveCount(0);
  await expect.poll(() => transitions(page)).toEqual(['skipped']);
});

test('navigates in a browser without view transitions', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() =>
    Object.defineProperty(document, 'startViewTransition', { value: undefined }),
  );
  await open(page, '/');
  await openGame(page);
  expect(errors).toEqual([]);
});

test('restores the scroll when going back', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 300 });
  await record(page);
  await open(page, '/juegos/pokemon/');
  const links = page.getByRole('main').getByRole('listitem').getByRole('link');
  await links.last().scrollIntoViewIfNeeded();
  const position = await page.evaluate(() => scrollY);
  expect(position).toBeGreaterThan(0);
  await links.last().click();
  await expect(page.getByRole('link', { name: 'Todas las expansiones de Pokémon' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await page.goBack();
  await expect(heading(page)).toHaveText('Pokémon');
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(position);
  const animated = (await transitions(page)).map((animations) => Number(animations) > 0);
  expect(animated).toEqual([true, true]);
});
