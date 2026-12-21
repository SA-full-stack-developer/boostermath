import { Page, expect } from '@playwright/test';
import { open, test } from './support/backup';
import { EMPTY_SCREENS } from './support/empty';
import { packLink, packLinks } from './support/home';
import { FIRST, WITHOUT_LOGO } from './support/packs';
import { THEMES, useTheme } from './support/visual';

const FOLDER = '02-DOCS/wiki/sdd/verifications/visual-review-home';
const VIEWPORTS = [
  { name: '360', size: { width: 360, height: 740 } },
  { name: '1280', size: { width: 1280, height: 800 } },
];
const PACK_PAGES = [
  { name: 'portada', path: '/' },
  { name: 'juego', path: '/juegos/pokemon/' },
];

const showPacks = async (page: Page) => {
  await expect(packLinks(page)).toHaveCount(10);
  for (const link of await packLinks(page).all()) await link.scrollIntoViewIfNeeded();
  await page.waitForLoadState('networkidle');
  await page.evaluate(async () => {
    await Promise.all([...document.images].map((image) => image.decode()));
    window.scrollTo(0, 0);
  });
};

for (const { name: width, size } of VIEWPORTS) {
  test.describe(`${width} px`, () => {
    test.use({ viewport: size, reducedMotion: 'reduce' });

    for (const theme of THEMES) {
      const file = (name: string) => `${FOLDER}/${name}-${theme}-${width}.png`;

      for (const { name, path } of PACK_PAGES) {
        test(`captura ${name} ${theme}`, async ({ page }) => {
          await useTheme(page, theme);
          await open(page, path);
          await expect(page.locator('html')).toHaveCSS('color-scheme', theme);
          await showPacks(page);
          await page.screenshot({ path: file(name), fullPage: true });
          if (path === '/') {
            await packLink(page, FIRST).screenshot({ path: file('sobre-con-logo') });
            await packLink(page, WITHOUT_LOGO).screenshot({ path: file('sobre-sin-logo') });
          }
        });
      }

      for (const screen of EMPTY_SCREENS) {
        test(`captura vacío ${screen.name} ${theme}`, async ({ page }) => {
          await useTheme(page, theme);
          await screen.open(page);
          await expect(page.getByRole('region', { name: 'Sobre vacío' })).toBeVisible();
          await expect(page.locator('html')).toHaveCSS('color-scheme', theme);
          await page.screenshot({
            path: file(`vacio-${screen.name.replaceAll(' ', '-')}`),
            fullPage: true,
          });
        });
      }
    }
  });
}
