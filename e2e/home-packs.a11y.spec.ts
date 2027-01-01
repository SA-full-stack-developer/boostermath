import { Page, expect } from '@playwright/test';
import { open, test } from './support/backup';
import { EMPTY_SCREENS } from './support/empty';
import { packLink, packLinks } from './support/home';
import { chooseLanguage } from './support/nav';
import { audit } from './support/own-list';
import { FIRST, FIRST_LOGO } from './support/packs';
import { THEMES, Theme, useTheme } from './support/visual';

const WIDTH = 360;
const LANGUAGES = ['es', 'en'] as const;

const auditBoth = async (page: Page, theme: Theme) => {
  await expect(page.locator('html')).toHaveCSS('color-scheme', theme);
  for (const language of LANGUAGES) {
    await chooseLanguage(page, language);
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    await audit(page, WIDTH);
  }
};

const PAGES = [
  {
    name: 'the home with its logos',
    show: async (page: Page) => {
      await open(page, '/');
      await packLink(page, FIRST).scrollIntoViewIfNeeded();
      await expect(packLink(page, FIRST).locator('img[src$=".webp"]')).toHaveCount(2);
    },
  },
  {
    name: 'the home with a logo that fails',
    show: async (page: Page) => {
      await page.route(FIRST_LOGO, (route) => route.abort());
      await open(page, '/');
      await packLink(page, FIRST).scrollIntoViewIfNeeded();
      await expect(packLink(page, FIRST).getByText(FIRST, { exact: true })).toHaveCount(2);
    },
  },
  {
    name: 'the home from a game address',
    show: async (page: Page) => {
      await open(page, '/?juego=pokemon');
      await expect(packLinks(page)).toHaveCount(14);
    },
  },
];

test.use({ viewport: { width: WIDTH, height: 740 }, reducedMotion: 'reduce' });

for (const theme of THEMES) {
  test.describe(`theme ${theme}`, () => {
    test.beforeEach(({ page }) => useTheme(page, theme));

    for (const { name, show } of PAGES) {
      test(`${name} passes the audit in both languages`, async ({ page }) => {
        await show(page);
        await auditBoth(page, theme);
      });
    }

    for (const screen of EMPTY_SCREENS) {
      test(`the empty ${screen.name} passes the audit in both languages`, async ({ page }) => {
        await screen.open(page);
        await expect(
          page.getByRole('main').getByRole('region', { name: 'Sobre vacío' }),
        ).toBeVisible();
        await auditBoth(page, theme);
      });
    }
  });
}
