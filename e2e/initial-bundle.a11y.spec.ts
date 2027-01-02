import { AxeBuilder } from '@axe-core/playwright';
import { Page, expect } from '@playwright/test';
import { test } from './support/backup';
import { chunkWith } from './support/chunks';
import { expectFits, expectNoTruncation, useWideFont } from './support/fit';
import { chooseLanguage } from './support/nav';
import { LANGUAGE_KEY, THEMES, useTheme } from './support/visual';

const RULES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const WIDTHS = [360, 1280];
const ENGLISH_PHRASE = 'The catalog could not be loaded.';
const NOTICE = 'No se ha podido cargar el inglés';

const violations = async (page: Page) =>
  (await new AxeBuilder({ page }).withTags(RULES).analyze()).violations.map(({ id }) => id);

const showNotice = async (page: Page, theme: 'light' | 'dark') => {
  await useTheme(page, theme);
  await page.addInitScript(
    ([key, value]) => localStorage.setItem(key, JSON.stringify({ v: 1, data: value })),
    [LANGUAGE_KEY, 'es'],
  );
  await page.route(`**/${chunkWith(ENGLISH_PHRASE)}`, (route) => route.abort());
  await page.goto('/');
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  await chooseLanguage(page, 'en');
  await expect(page.getByText(NOTICE)).toBeVisible();
};

for (const width of WIDTHS) {
  for (const theme of THEMES) {
    test.describe(`IB-6 the language notice at ${width} px, ${theme}`, () => {
      test.use({ viewport: { width, height: 740 } });

      test('IB-14 passes axe and fits with a wide font', async ({ page }) => {
        await showNotice(page, theme);
        expect(await violations(page)).toEqual([]);
        await useWideFont(page);
        await expectNoTruncation(page.getByText(NOTICE));
        await expectFits(page, width, [page.getByText(NOTICE)]);
        expect(await violations(page)).toEqual([]);
      });
    });
  }
}

test.describe('the audit catches a weak contrast in the notice', () => {
  test.use({ viewport: { width: 360, height: 740 } });

  test('IB-14 axe reports color-contrast when the notice text is pale', async ({ page }) => {
    await showNotice(page, 'light');
    expect(await violations(page)).toEqual([]);
    await page.addStyleTag({ content: '[role="status"] p { color: #cccccc !important }' });
    expect(await violations(page)).toContain('color-contrast');
  });
});
