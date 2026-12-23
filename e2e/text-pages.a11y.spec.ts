import { AxeBuilder } from '@axe-core/playwright';
import { Page, expect } from '@playwright/test';
import { open, test } from './support/backup';
import {
  NARROW_WIDTHS,
  expectFits,
  expectNoTruncation,
  expectTapTarget,
  useWideFont,
} from './support/fit';
import { LANGUAGE_KEY, THEMES, useTheme } from './support/visual';

type Language = 'es' | 'en';
const LANGUAGES: Language[] = ['es', 'en'];
const RULES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const WIDTHS = [...NARROW_WIDTHS, 1280];
const PAGES = [
  { name: 'data', path: '/data', hasIndex: false },
  { name: 'faq', path: '/faq/', hasIndex: true },
  { name: 'glossary', path: '/glosario/', hasIndex: true },
  { name: 'legal', path: '/aviso-legal/', hasIndex: false },
  { name: 'calculator', path: '/calculadora/', hasIndex: false },
];

const show = async (page: Page, path: string, language: Language, theme: 'light' | 'dark') => {
  await useTheme(page, theme);
  await page.addInitScript(
    ([key, value]) => localStorage.setItem(key, JSON.stringify({ v: 1, data: value })),
    [LANGUAGE_KEY, language],
  );
  await page.addInitScript(() => localStorage.setItem('boostermath.v1.cal', '{}'));
  await open(page, path);
  await expect(page.locator('html')).toHaveCSS('color-scheme', theme);
};
const violations = async (page: Page) =>
  (await new AxeBuilder({ page }).withTags(RULES).analyze()).violations.map(({ id }) => id);

for (const width of WIDTHS) {
  for (const theme of THEMES) {
    for (const language of LANGUAGES) {
      test.describe(`text pages at ${width} px, ${theme}, ${language}`, () => {
        test.use({ viewport: { width, height: 740 } });

        for (const { name, path, hasIndex } of PAGES) {
          test(`5c-10 ${name} passes axe and fits with a wide font`, async ({ page }) => {
            await show(page, path, language, theme);
            expect(await violations(page)).toEqual([]);
            await useWideFont(page);
            await expectNoTruncation(page.getByRole('main').locator('h1, h2, p, a, button'));
            const buttons = page.getByRole('main').getByRole('button');
            const links = page.getByRole('navigation', { name: /^(En esta página|On this page)$/ });
            if (name === 'data') await expectTapTarget(buttons);
            if (hasIndex) await expectTapTarget(links.getByRole('link'));
            else await expect(links).toHaveCount(0);
            await expectFits(page, width, [page.getByRole('main')]);
            expect(await violations(page)).toEqual([]);
          });
        }
      });
    }
  }
}

test.describe('the audit catches a weak contrast in the index', () => {
  test.use({ viewport: { width: 360, height: 740 } });

  test('5c-10 axe reports color-contrast when the index text is pale', async ({ page }) => {
    await show(page, '/faq/', 'es', 'light');
    expect(await violations(page)).toEqual([]);
    await page.addStyleTag({ content: 'nav a { color: #cccccc !important }' });
    expect(await violations(page)).toContain('color-contrast');
  });
});
