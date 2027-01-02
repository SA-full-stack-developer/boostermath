import { expect, test } from '@playwright/test';
import {
  blockExternalRequests,
  collectHydrationErrors,
  prerenderedRoutes,
} from './support/hydration';
import { IPHONE_SAFARI, installButton } from './support/install';
import { openMore } from './support/nav';
import { LANGUAGE_KEY } from './support/visual';

const LANGUAGES = ['es', 'en'] as const;

test.describe('hydration of the prerendered pages', () => {
  test('the prerendered build has the home page and its pages', () => {
    const routes = prerenderedRoutes();
    expect(routes).toContain('/');
    expect(routes.length).toBeGreaterThanOrEqual(10);
    expect(routes).toContain('/juegos/pokemon/30-aniversario/');
    expect(routes).toContain('/tools/');
    expect(routes.filter((route) => /^\/calculadora\//.test(route))).toEqual([]);
  });

  for (const language of LANGUAGES) {
    for (const route of prerenderedRoutes()) {
      test(`${route} hydrates without errors in ${language}`, async ({ page }) => {
        const errors = collectHydrationErrors(page);
        await blockExternalRequests(page);
        await page.addInitScript(
          ([key, value]) => localStorage.setItem(key, JSON.stringify({ v: 1, data: value })),
          [LANGUAGE_KEY, language] as const,
        );
        await page.goto(route);
        await expect(page.locator('html')).toHaveAttribute('lang', language);
        await page.waitForLoadState('networkidle');
        expect(errors).toEqual([]);
      });
    }
  }

  test('the collector catches both console errors and uncaught errors', async ({ page }) => {
    const errors = collectHydrationErrors(page);
    await page.addInitScript(() => {
      console.error('NG0500 from the console');
      setTimeout(() => {
        throw new Error('NG0500 from an uncaught error');
      });
    });
    await page.goto('/');
    await expect.poll(() => errors.length).toBe(2);
    expect(errors.join('\n')).toContain('from the console');
    expect(errors.join('\n')).toContain('from an uncaught error');
  });

  test('a changed heading in the prerendered page is detected', async ({ page }) => {
    const errors = collectHydrationErrors(page);
    await blockExternalRequests(page);
    await page.route('**/', async (route) => {
      const response = await route.fetch();
      const body = (await response.text()).replace(/<h1/, '<h2').replace(/<\/h1>/, '</h2>');
      await route.fulfill({ response, body });
    });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(errors.join('\n')).toContain('NG0500');
  });

  test('a third-party host that never answers does not stall the page', async ({ page }) => {
    const host = 'https://unreachable.example.test/';
    await page.route(`${host}**`, () => undefined);
    await blockExternalRequests(page);
    await page.goto('/');
    await page.evaluate((src) => {
      const image = document.createElement('img');
      image.src = src;
      document.body.append(image);
    }, `${host}product.png`);
    await page.waitForLoadState('networkidle', { timeout: 5000 });
  });
});

test.describe('hydration with «Instalar» on offer', () => {
  test.use({ userAgent: IPHONE_SAFARI, viewport: { width: 390, height: 844 } });

  test('[pwa-release] AC10 adds «Instalar» after hydrating without errors', async ({ page }) => {
    const errors = collectHydrationErrors(page);
    await blockExternalRequests(page);
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await openMore(page);
    await expect(installButton(page)).toBeVisible();
    expect(errors).toEqual([]);
  });
});
