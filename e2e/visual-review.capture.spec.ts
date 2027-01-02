import { Page } from '@playwright/test';
import { test } from './support/backup';
import { SCREENS, THEMES, VERDICTS, openScreen } from './support/visual';

const FOLDER = '02-DOCS/wiki/sdd/verifications/visual-review';
const VIEWPORTS = [
  { name: '360', size: { width: 360, height: 740 } },
  { name: '1280', size: { width: 1280, height: 800 } },
];

const inGray = (page: Page) =>
  page.evaluate(() => {
    document.documentElement.style.filter = 'grayscale(1)';
  });

const addBrandButton = (page: Page) =>
  page.evaluate((word) => {
    const stamp = [...document.querySelectorAll('main *')].find(
      (element) => element.children.length > 0 && element.textContent?.trim() === word,
    );
    const brand = document.createElement('button');
    brand.type = 'button';
    brand.className = 'button button--primary';
    brand.textContent = 'Guardar';
    stamp?.after(brand);
  }, VERDICTS[0].text);

for (const { name: width, size } of VIEWPORTS) {
  test.describe(`${width} px`, () => {
    test.use({ viewport: size, reducedMotion: 'reduce' });

    for (const theme of THEMES) {
      for (const screen of SCREENS) {
        test(`captura ${screen.name} ${theme}`, async ({ page }) => {
          await openScreen(page, screen, theme);
          await page.screenshot({
            path: `${FOLDER}/${screen.name}-${theme}-${width}.png`,
            fullPage: !screen.isDialog,
          });
        });
      }
    }
  });
}

test.describe('escala de grises a 360 px', () => {
  test.use({ viewport: VIEWPORTS[0].size, reducedMotion: 'reduce' });

  for (const theme of THEMES) {
    test(`veredictos y «Compra» junto al botón de marca ${theme}`, async ({ page }) => {
      await openScreen(page, SCREENS[1], theme);
      await inGray(page);
      await page.getByRole('main').screenshot({ path: `${FOLDER}/gris-veredictos-${theme}.png` });
      await addBrandButton(page);
      await page
        .getByRole('listitem')
        .filter({ hasText: VERDICTS[0].product })
        .screenshot({ path: `${FOLDER}/gris-compra-y-boton-${theme}.png` });
    });
  }
});
