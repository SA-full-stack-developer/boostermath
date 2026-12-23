import { expect, test } from '@playwright/test';
import { collectHydrationErrors, prerenderedRoutes } from './support/hydration';
import { LANGUAGE_KEY } from './support/visual';

const LANGUAGES = ['es', 'en'] as const;

test.describe('hydration of the prerendered pages', () => {
  for (const language of LANGUAGES) {
    for (const route of prerenderedRoutes()) {
      test(`${route} hydrates without errors in ${language}`, async ({ page }) => {
        const errors = collectHydrationErrors(page);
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

  test('a changed heading in the prerendered page is detected', async ({ page }) => {
    const errors = collectHydrationErrors(page);
    await page.route('**/', async (route) => {
      const response = await route.fetch();
      const body = (await response.text()).replace(/<h1/, '<h2').replace(/<\/h1>/, '</h2>');
      await route.fulfill({ response, body });
    });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(errors.join('\n')).toContain('NG0500');
  });
});
