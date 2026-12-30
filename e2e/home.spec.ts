import { Page, expect, test } from '@playwright/test';
import { chooseLanguage, languageButton, languageGroup, mainNav } from './support/nav';

const SPANISH = {
  lang: 'es' as const,
  tagline: 'Descubre el precio real de cada sobre.',
  skip: 'Saltar al contenido',
  title: 'BoosterMath: precio real por sobre de productos TCG',
  description:
    'BoosterMath te ayuda a saber si un producto TCG está caro o barato según su precio real por sobre.',
};
const ENGLISH = {
  lang: 'en' as const,
  tagline: 'Find out the real price of every booster.',
  skip: 'Skip to content',
  title: 'BoosterMath: real price per TCG booster',
  description:
    'BoosterMath helps you tell whether a TCG product is cheap or expensive by its real price per booster.',
};
type Home = typeof SPANISH | typeof ENGLISH;

const expectTexts = async (page: Page, home: Home) => {
  await expect(page).toHaveURL('/');
  await expect(page.locator('html')).toHaveAttribute('lang', home.lang);
  await expect(page.getByRole('banner')).toContainText('BoosterMath');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('BoosterMath');
  await expect(page.getByRole('main').getByRole('paragraph').first()).toHaveText(home.tagline);
};

const expectHome = async (page: Page, home: Home) => {
  await expectTexts(page, home);
  await expect(
    languageGroup(page).getByRole('button', { name: /^(ES|EN)$/, includeHidden: true }),
  ).toHaveText(['ES', 'EN']);
  await expect(languageButton(page, home.lang)).toHaveAttribute('aria-current', 'true');
  await expect(page.locator('[aria-current]')).toHaveCount(2);
};

const expectMetadata = async (page: Page, home: Home) => {
  const url = 'https://boostermath.com.es/';
  await expect(page).toHaveTitle(home.title);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', url);
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', url);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    home.description,
  );
  await expect(page.locator('link[rel="alternate"]')).toHaveCount(0);
};

const waitForApp = (page: Page) => expect(page.locator('app-root')).not.toHaveAttribute('ngh');

const openIn = async (page: Page, home: Home) => {
  await page.goto('/');
  await waitForApp(page);
  if (home === ENGLISH) await chooseLanguage(page, home.lang);
  await expectHome(page, home);
};

test('CA-03 shows the home in Spanish on the first visit', async ({ page }) => {
  await page.goto('/');
  await expectHome(page, SPANISH);
});

test('CA-04 keeps English after reloading', async ({ page }) => {
  await openIn(page, ENGLISH);
  await page.reload();
  await waitForApp(page);
  await expectHome(page, ENGLISH);
  await expectMetadata(page, ENGLISH);
});

test('CA-05 keeps a choice made before the app starts', async ({ page }) => {
  let release: () => void = () => undefined;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/main-*.js', async (route) => {
    await held;
    await route.continue();
  });
  await page.goto('/', { waitUntil: 'commit' });
  await chooseLanguage(page, ENGLISH.lang);
  await expectTexts(page, SPANISH);
  release();
  await expectHome(page, ENGLISH);
});

for (const [home, other] of [
  [SPANISH, ENGLISH],
  [ENGLISH, SPANISH],
]) {
  test(`CA-05 switches from ${home.lang} to ${other.lang} without reloading`, async ({ page }) => {
    await openIn(page, home);
    await page.evaluate(() => document.documentElement.setAttribute('data-kept', 'yes'));
    await chooseLanguage(page, other.lang);
    await expectHome(page, other);
    await expectMetadata(page, other);
    await expect(page.locator('html')).toHaveAttribute('data-kept', 'yes');
  });

  test(`CA-07 switches from ${home.lang} to ${other.lang} with the keyboard`, async ({ page }) => {
    await openIn(page, home);
    await page.reload();
    await waitForApp(page);
    const target = languageButton(page, other.lang);
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: home.skip })).toBeFocused();
    for (const link of await page.getByRole('banner').getByRole('link').all()) {
      await page.keyboard.press('Tab');
      await expect(link).toBeFocused();
    }
    await page.keyboard.press('Tab');
    await expect(
      page.getByRole('banner').getByRole('button', { name: /^(Tema oscuro|Dark theme)$/ }),
    ).toBeFocused();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    const opener = languageGroup(page).getByRole('button', { name: /^(Idioma|Language)$/ });
    await expect(opener).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(mainNav(page).getByRole('button', { name: /^(Más|More)$/ })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    if (other === ENGLISH) await page.keyboard.press('Tab');
    await expect(target).toBeFocused();
    await expect(target).toHaveCSS('outline-style', 'solid');
    await expect(target).toHaveCSS('outline-width', '3px');
    await page.keyboard.press('Enter');
    await expectHome(page, other);
    await expect(
      languageGroup(page).getByRole('button', { name: /^(Idioma|Language)$/ }),
    ).toBeFocused();
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('CA-06 reads Spanish and offers no language switch', async ({ page }) => {
    await page.goto('/');
    await expectTexts(page, SPANISH);
    await expectMetadata(page, SPANISH);
    const languages = page.getByRole('group', { name: 'Idioma', includeHidden: true });
    await expect(languages).toHaveCount(2);
    for (const group of await languages.all()) await expect(group).toBeHidden();
  });
});

for (const home of [SPANISH, ENGLISH]) {
  for (const width of [360, 1440]) {
    test(`CA-09 fits ${home.lang} in ${width} px without console errors`, async ({ page }) => {
      const errors: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
      });
      page.on('pageerror', (error) => errors.push(error.message));
      await page.setViewportSize({ width, height: 800 });
      await openIn(page, home);
      await page.reload();
      await waitForApp(page);
      await expectHome(page, home);
      await page.waitForLoadState('networkidle');
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBeLessThanOrEqual(width);
      expect(errors).toEqual([]);
    });
  }
}

test('CA-16 leaves nothing installable or offline', async ({ page, context }) => {
  await page.goto('/');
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
