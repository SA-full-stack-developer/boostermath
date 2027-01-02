import { Page, expect } from '@playwright/test';
import { LIBRARY_KEY, SEED, test } from './support/backup';
import { morePanel, moreTab } from './support/nav';

test.use({ viewport: { width: 412, height: 823 }, isMobile: true, hasTouch: true });

const LOADS = [
  { name: 'a page painted on the client', path: '/calendar', isServed: false },
  { name: 'a page served already painted', path: '/metodologia/', isServed: true },
  { name: 'the served redirect of a game', path: '/juegos/pokemon', isServed: true },
  { name: 'the redirect of an own game made by the app', path: '/juegos/mio', isServed: false },
];

const holdPageCode = async (page: Page) => {
  let release: () => void = () => undefined;
  const released = new Promise<void>((resolve) => (release = resolve));
  await page.route(/\/chunk-[^/]+\.js$/, async (route) => {
    await released;
    await route.continue();
  });
  return release;
};

for (const { name, path, isServed } of LOADS) {
  test(`[perf-movil] AC5 keeps «Más» open when ${name} finishes loading`, async ({ page }) => {
    await page.addInitScript(
      ([key, data]) => localStorage.setItem(key, JSON.stringify({ v: 1, data })),
      [LIBRARY_KEY, SEED[LIBRARY_KEY]] as const,
    );
    const release = await holdPageCode(page);
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    await expect(async () => {
      await moreTab(page).click();
      await expect(morePanel(page)).toBeVisible({ timeout: 500 });
    }).toPass();
    await expect(page.locator('main')).toHaveCount(isServed ? 1 : 0);
    release();
    await expect(page.locator('main h1')).toBeAttached();
    await page.waitForLoadState('networkidle');
    await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
    await expect(morePanel(page)).toBeVisible();
    await expect(moreTab(page)).toHaveAttribute('aria-expanded', 'true');
  });
}
