import { Page } from '@playwright/test';
import { SEED, openSeeded, test } from './support/backup';
import { mainNav, openPanel } from './support/nav';
import { LANGUAGE_KEY, THEMES, useTheme } from './support/visual';

const FOLDER = '02-DOCS/wiki/sdd/verifications/visual-review-header';
const LANGUAGES = ['es', 'en'] as const;
const VIEWPORTS = [
  { name: '360', size: { width: 360, height: 740 } },
  { name: '1280', size: { width: 1280, height: 800 } },
];

const openFooter = async (page: Page) => {
  const footer = page.getByRole('contentinfo');
  for (const toggle of await footer.getByRole('button').all()) await toggle.click();
  await footer.scrollIntoViewIfNeeded();
};

const STATES = [
  { name: 'cerrada', path: '/', show: async () => undefined },
  { name: 'marca-activa', path: '/favorites', show: async () => undefined },
  { name: 'juegos', path: '/', show: (page: Page) => openPanel(page, 'Juegos') },
  { name: 'mas', path: '/', show: (page: Page) => openPanel(page, 'Más') },
  { name: 'pie', path: '/', show: openFooter },
];

for (const { name: width, size } of VIEWPORTS) {
  test.describe(`${width} px`, () => {
    test.use({ viewport: size, reducedMotion: 'reduce' });

    for (const theme of THEMES) {
      for (const language of LANGUAGES) {
        for (const { name, path, show } of STATES) {
          test(`captura ${name} ${theme} ${language}`, async ({ page }) => {
            await useTheme(page, theme);
            await openSeeded(page, path, { ...SEED, [LANGUAGE_KEY]: language });
            await show(page);
            await page.screenshot({ path: `${FOLDER}/${name}-${theme}-${language}-${width}.png` });
          });
        }
      }

      test(`captura en gris la pestaña activa ${theme}`, async ({ page }) => {
        await useTheme(page, theme);
        await openSeeded(page, '/favorites', SEED);
        await page.evaluate(() => {
          document.documentElement.style.filter = 'grayscale(1)';
        });
        await (width === '360' ? mainNav(page) : page.getByRole('banner')).screenshot({
          path: `${FOLDER}/gris-pestana-activa-${theme}-${width}.png`,
        });
      });
    }
  });
}
