import { Page, expect, test } from '@playwright/test';

const SPANISH = {
  path: '/',
  lang: 'es',
  tagline: 'Descubre el precio real de cada sobre.',
  switchText: ['ES', 'English'],
  otherLink: 'English',
  title: 'BoosterMath: precio real por sobre de productos TCG',
  canonical: 'https://boostermath.com.es/',
};
const ENGLISH = {
  path: '/en/',
  lang: 'en',
  tagline: 'Find out the real price of every booster pack.',
  switchText: ['Español', 'EN'],
  otherLink: 'Español',
  title: 'BoosterMath: real price per TCG booster pack',
  canonical: 'https://boostermath.com.es/en/',
};
const HOMES = [SPANISH, ENGLISH];
type Home = typeof SPANISH;

const expectHome = async (page: Page, home: Home) => {
  await expect(page).toHaveURL(new RegExp(`:\\d+${home.path}$`));
  await expect(page.locator('html')).toHaveAttribute('lang', home.lang);
  await expect(page.getByRole('banner')).toContainText('BoosterMath');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('BoosterMath');
  await expect(page.getByRole('main').getByRole('paragraph')).toHaveText(home.tagline);
  await expect(page.getByRole('navigation').locator('> *')).toHaveText(home.switchText);
};

const expectMetadata = async (page: Page, home: Home) => {
  await expect(page).toHaveTitle(home.title);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', home.canonical);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', home.canonical);
  await expect(page.locator('link[rel="alternate"]')).toHaveCount(3);
};

const waitForApp = (page: Page) => expect(page.locator('app-root')).not.toHaveAttribute('ngh');

for (const [home, other] of [
  [SPANISH, ENGLISH],
  [ENGLISH, SPANISH],
]) {
  test(`${home.lang === 'es' ? 'CA-03' : 'CA-04'} shows the home in ${home.lang}`, async ({
    page,
  }) => {
    await page.goto(home.path);
    await expectHome(page, home);
  });

  test(`CA-05 switches from ${home.lang} to ${other.lang} without reloading`, async ({ page }) => {
    await page.goto(home.path);
    await page.evaluate(() => document.documentElement.setAttribute('data-kept', 'yes'));
    await page.getByRole('link', { name: home.otherLink }).click();
    await expectHome(page, other);
    await expectMetadata(page, other);
    await expect(page.locator('html')).toHaveAttribute('data-kept', 'yes');
  });

  test(`CA-07 switches from ${home.lang} to ${other.lang} with the keyboard`, async ({ page }) => {
    await page.goto(home.path);
    const link = page.getByRole('link', { name: home.otherLink });
    await page.keyboard.press('Tab');
    await expect(link).toBeFocused();
    await expect(link).toHaveCSS('outline-style', 'solid');
    await expect(link).toHaveCSS('outline-width', '3px');
    await page.keyboard.press('Enter');
    await expectHome(page, other);
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const [home, other] of [
    [SPANISH, ENGLISH],
    [ENGLISH, SPANISH],
  ]) {
    test(`CA-06 reads ${home.lang} and follows a plain link to ${other.lang}`, async ({ page }) => {
      await page.goto(home.path);
      await expectHome(page, home);
      const loaded = page.waitForResponse(
        (response) =>
          response.request().isNavigationRequest() && response.url().endsWith(other.path),
      );
      await page.getByRole('link', { name: home.otherLink }).click();
      expect((await loaded).status()).toBe(200);
      await expectHome(page, other);
      await expectMetadata(page, other);
    });
  }
});

for (const home of HOMES) {
  for (const width of [360, 1440]) {
    test(`CA-09 fits ${home.path} in ${width} px without console errors`, async ({ page }) => {
      const errors: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
      });
      page.on('pageerror', (error) => errors.push(error.message));
      await page.setViewportSize({ width, height: 800 });
      await page.goto(home.path);
      await waitForApp(page);
      await expectHome(page, home);
      await page.waitForLoadState('networkidle');
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBeLessThanOrEqual(width);
      expect(errors).toEqual([]);
    });
  }

  test(`CA-16 leaves nothing installable or offline at ${home.path}`, async ({ page, context }) => {
    await page.goto(home.path);
    await page.waitForLoadState('networkidle');
    await expect(page.locator('link[rel="manifest"]')).toHaveCount(0);
    const leftovers = await page.evaluate(async () => ({
      workers: (await navigator.serviceWorker.getRegistrations()).length,
      caches: (await caches.keys()).length,
      stored: localStorage.length + sessionStorage.length,
    }));
    expect(leftovers).toEqual({ workers: 0, caches: 0, stored: 0 });
    expect(await context.cookies()).toEqual([]);
  });
}
