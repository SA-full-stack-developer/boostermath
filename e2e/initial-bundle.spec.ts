import { Page, expect, test } from '@playwright/test';
import { chunkWith, contentOf, mainContent } from './support/chunks';
import { chooseLanguage, mainNav } from './support/nav';
import { LANGUAGE_KEY } from './support/visual';

const MIGRATION_PHRASE = 'The migrated data is not valid';
const OLD_KEY = 'boostermath.v1.cal';
const OLD_DATA = JSON.stringify({ mine: [{ id: 'm', d: '2026-01-01', t: 'Mine' }] });
const DONE = 'boostermath.v2.migration';
const ENGLISH_PHRASE = 'The catalog could not be loaded.';
const TAGLINES = {
  es: 'Descubre el precio real de cada sobre.',
  en: 'Find out the real price of every booster.',
};
const NOTICE = {
  es: 'No se ha podido cargar el inglés. Comprueba tu conexión y vuelve a intentarlo.',
  en: 'English could not be loaded. Check your connection and try again.',
};

const saveLanguage = (page: Page, language: 'es' | 'en') =>
  page.addInitScript(
    ([key, value]) => localStorage.setItem(key, JSON.stringify({ v: 1, data: value })),
    [LANGUAGE_KEY, language] as const,
  );
const expectLanguage = async (page: Page, language: 'es' | 'en') => {
  await expect(page.locator('html')).toHaveAttribute('lang', language);
  await expect(page.getByRole('main').getByRole('paragraph').first()).toHaveText(
    TAGLINES[language],
  );
};

const seed = (page: Page, withOldData: boolean) =>
  page.addInitScript(
    ([language, oldKey, oldData, isOld]) => {
      localStorage.setItem(language, JSON.stringify({ v: 1, data: 'es' }));
      if (isOld && localStorage.getItem(oldKey) === null) localStorage.setItem(oldKey, oldData);
    },
    [LANGUAGE_KEY, OLD_KEY, OLD_DATA, withOldData] as const,
  );
const countRequests = (page: Page, name: string) => {
  const urls: string[] = [];
  page.on('request', (request) => {
    if (request.url().endsWith(name)) urls.push(request.url());
  });
  return urls;
};
const stored = (page: Page, key: string) =>
  page.evaluate((name) => localStorage.getItem(name), key);

test.describe('IB-8 the migration chunk', () => {
  test('IB-8 the helper fails when no chunk has the phrase', () => {
    expect(() => chunkWith('A phrase that no chunk has')).toThrow('found 0');
  });

  test('IB-8 is not requested without old keys', async ({ page }) => {
    const requests = countRequests(page, chunkWith(MIGRATION_PHRASE));
    await seed(page, false);
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(requests).toEqual([]);
  });

  test('IB-8 is requested once with old keys and migrates', async ({ page }) => {
    const requests = countRequests(page, chunkWith(MIGRATION_PHRASE));
    await seed(page, true);
    await page.goto('/');
    await expect.poll(() => stored(page, DONE)).not.toBeNull();
    await page.waitForLoadState('networkidle');
    expect(requests).toHaveLength(1);
  });
});

test('IB-10 postpones when the migration chunk does not arrive and migrates on the next visit', async ({
  page,
}) => {
  const name = chunkWith(MIGRATION_PHRASE);
  await seed(page, true);
  await page.route(`**/${name}`, (route) => route.abort());
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByText('Tus datos de la versión anterior siguen a salvo')).toBeVisible();
  expect(await stored(page, OLD_KEY)).toBe(OLD_DATA);
  expect(await stored(page, DONE)).toBeNull();

  await page.unroute(`**/${name}`);
  await page.reload();
  await expect.poll(() => stored(page, DONE)).not.toBeNull();
  await expect(page.getByText('Tus datos de la versión anterior siguen a salvo')).toBeHidden();
});

for (const width of [1280, 360]) {
  test(`IB-6 stays in Spanish with a notice when English does not arrive, at ${width} px`, async ({
    page,
  }) => {
    const name = chunkWith(ENGLISH_PHRASE);
    const requests = countRequests(page, name);
    await page.setViewportSize({ width, height: 800 });
    await saveLanguage(page, 'es');
    await page.route(`**/${name}`, (route) => route.abort());
    await page.goto('/');
    await expectLanguage(page, 'es');

    await chooseLanguage(page, 'en');
    await expect(page.getByText(NOTICE.es)).toBeVisible();
    await expect(page.locator('[lang="en"]').getByText(NOTICE.en)).toBeVisible();
    await expectLanguage(page, 'es');
    expect(JSON.parse((await stored(page, LANGUAGE_KEY)) ?? 'null').data).toBe('es');

    await page.unroute(`**/${name}`);
    await chooseLanguage(page, 'en');
    await expectLanguage(page, 'en');
    await expect(page.getByText(NOTICE.es)).toBeHidden();
    expect(requests).toHaveLength(2);
    expect(JSON.parse((await stored(page, LANGUAGE_KEY)) ?? 'null').data).toBe('en');
  });
}

interface Watched {
  langs: string[];
  hasKeys: boolean;
  hasSpanish: boolean;
}
const PAGES = [
  { path: '/', title: 'BoosterMath: real price per TCG booster', spanish: '' },
  { path: '/faq/', title: 'Frequently asked questions about BoosterMath', spanish: '' },
  { path: '/juegos/pokemon', title: /: price per booster \| BoosterMath$/, spanish: '' },
  { path: '/calendar', title: 'Calendar | BoosterMath', spanish: 'Calendario' },
];
const watch = (page: Page, spanish: string) =>
  page.addInitScript((word) => {
    const state = Object.assign(window, {
      langs: [] as string[],
      hasKeys: false,
      hasSpanish: false,
    });
    const key = /\b(common|home|catalog|calendar|news|data|tools|pages|seo|notFound)\.\w+\.\w+/;
    new MutationObserver((records) => {
      const text = document.querySelector('app-root')?.textContent ?? '';
      if (key.test(text)) state.hasKeys = true;
      if (word && text.includes(word)) state.hasSpanish = true;
      for (const record of records) {
        if (record.attributeName === 'lang' && record.target === document.documentElement) {
          state.langs.push(document.documentElement.lang);
        }
      }
    }).observe(document, {
      attributes: true,
      attributeFilter: ['lang'],
      characterData: true,
      childList: true,
      subtree: true,
    });
  }, spanish);
const watched = (page: Page) =>
  page.evaluate(() => {
    const { langs, hasKeys, hasSpanish } = window as unknown as Watched;
    return { langs, hasKeys, hasSpanish };
  });

test.describe('IB-4 opening with English stored', () => {
  for (const { path, title, spanish } of PAGES) {
    test(`IB-4 waits for English before painting, in ${path}`, async ({ page }) => {
      const name = chunkWith(ENGLISH_PHRASE);
      await saveLanguage(page, 'en');
      await watch(page, spanish);
      await page.route(`**/${name}`, async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 500));
        await route.continue();
      });
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      await expect(page).toHaveTitle(title);
      await expect(mainNav(page).getByRole('link', { name: 'Games' })).toBeVisible();
      await page.waitForLoadState('networkidle');
      expect(await watched(page)).toEqual({
        langs: ['en'],
        hasKeys: false,
        hasSpanish: false,
      });
    });

    test(`IB-4 paints in Spanish without asking for English, in ${path}`, async ({ page }) => {
      const requests = countRequests(page, chunkWith(ENGLISH_PHRASE));
      await saveLanguage(page, 'es');
      await page.goto(path);
      await expect(page.locator('html')).toHaveAttribute('lang', 'es');
      await expect(mainNav(page).getByRole('link', { name: 'Juegos' })).toBeVisible();
      await page.waitForLoadState('networkidle');
      expect(requests).toEqual([]);
    });
  }
});

const never = (page: Page, name: string) => page.route(`**/${name}`, () => undefined);

test.describe('IB-15 English that does not answer', () => {
  for (const path of ['/', '/calendar']) {
    test(`IB-15 opens in Spanish with the notice after 5 s, in ${path}`, async ({ page }) => {
      const name = chunkWith(ENGLISH_PHRASE);
      await saveLanguage(page, 'en');
      await never(page, name);
      await page.goto(path, { waitUntil: 'commit' });
      await expect(page.getByText(NOTICE.es)).toBeVisible({ timeout: 10_000 });
      await expect(page.locator('html')).toHaveAttribute('lang', 'es');
      await expect(mainNav(page).getByRole('link', { name: 'Juegos' })).toBeVisible();
      const theme = page.getByRole('banner').getByRole('button', { name: 'Tema oscuro' });
      await theme.click();
      await expect(theme).toHaveAttribute('aria-pressed', 'false');
      expect(JSON.parse((await stored(page, LANGUAGE_KEY)) ?? 'null').data).toBe('en');

      await page.unrouteAll({ behavior: 'ignoreErrors' });
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      await expect(mainNav(page).getByRole('link', { name: 'Games' })).toBeVisible();
      await expect(page.getByText(NOTICE.es)).toBeHidden();
    });
  }

  test('IB-15 stays in Spanish with the notice 5 s after picking English, and does not change by itself', async ({
    page,
  }) => {
    const name = chunkWith(ENGLISH_PHRASE);
    await saveLanguage(page, 'es');
    await page.goto('/');
    await expectLanguage(page, 'es');
    await never(page, name);
    await chooseLanguage(page, 'en');
    await expect(page.getByText(NOTICE.es)).toBeVisible({ timeout: 10_000 });
    await expectLanguage(page, 'es');
    expect(JSON.parse((await stored(page, LANGUAGE_KEY)) ?? 'null').data).toBe('es');

    await page.unrouteAll({ behavior: 'ignoreErrors' });
    await page.waitForTimeout(500);
    await expectLanguage(page, 'es');
  });
});

const SPANISH_PHRASE = 'No se ha podido cargar el formulario';
const hasOnlySpanish = (code: string) =>
  code.includes(SPANISH_PHRASE) && !code.includes(ENGLISH_PHRASE);

test.describe('IB-2 the main bundle', () => {
  test('IB-2 has the Spanish dictionary and not the English one', () => {
    expect(hasOnlySpanish(mainContent())).toBe(true);
  });

  test('IB-2 the guard fails when it is given the English chunk as if it were main', () => {
    expect(hasOnlySpanish(contentOf(chunkWith(ENGLISH_PHRASE)))).toBe(false);
  });
});

test.describe('IB-3 English is only asked for when it is the stored language', () => {
  for (const stored of ['es', 'none'] as const) {
    test(`IB-3 does not ask for English with ${stored} stored`, async ({ page }) => {
      const requests = countRequests(page, chunkWith(ENGLISH_PHRASE));
      if (stored === 'es') await saveLanguage(page, 'es');
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await expectLanguage(page, 'es');
      expect(requests).toEqual([]);
    });
  }

  test('IB-3 asks for English with English stored', async ({ page }) => {
    const requests = countRequests(page, chunkWith(ENGLISH_PHRASE));
    await saveLanguage(page, 'en');
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await expectLanguage(page, 'en');
    expect(requests).toHaveLength(1);
  });
});

test('IB-5 switches text, lang, title and og:locale back and forth with one request', async ({
  page,
}) => {
  const requests = countRequests(page, chunkWith(ENGLISH_PHRASE));
  await saveLanguage(page, 'es');
  await page.goto('/');
  const locale = page.locator('meta[property="og:locale"]');
  const titles = {
    es: 'BoosterMath: precio real por sobre de productos TCG',
    en: 'BoosterMath: real price per TCG booster',
  };
  const locales = { es: 'es_ES', en: 'en_GB' };
  for (const language of ['es', 'en', 'es', 'en'] as const) {
    if (language !== 'es' || requests.length) await chooseLanguage(page, language);
    await expectLanguage(page, language);
    await expect(page).toHaveTitle(titles[language]);
    await expect(locale).toHaveAttribute('content', locales[language]);
  }
  expect(requests).toHaveLength(1);
});
