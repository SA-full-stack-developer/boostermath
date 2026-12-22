import { Locator, Page, expect } from '@playwright/test';
import { CATALOG_PAGE, open, test } from './support/backup';
import { button, dialog } from './support/own-list';
import { THEMES, useTheme } from './support/visual';

const FOLDER = '02-DOCS/wiki/sdd/verifications/visual-review-forms';
const ZOOM = 8;
const VIEWPORTS = [
  { width: 320, height: 640 },
  { width: 360, height: 740 },
  { width: 1280, height: 800 },
];
const FORMS = [
  {
    name: 'juego-nuevo',
    path: '/',
    show: (page: Page) => button(page, 'Nuevo juego').click(),
  },
  {
    name: 'producto-nuevo',
    path: CATALOG_PAGE,
    show: (page: Page) => button(page, 'Añadir producto').click(),
  },
];

const scrollTo = (modal: Locator, share: number) =>
  modal.evaluate(
    (element, at) => element.scrollTo(0, (element.scrollHeight - element.clientHeight) * at),
    share,
  );

for (const theme of THEMES) {
  test.describe(`close button zoomed, ${theme}`, () => {
    test.use({ viewport: { width: 360, height: 740 }, deviceScaleFactor: ZOOM });

    test('captura la X ampliada', async ({ page }) => {
      await useTheme(page, theme);
      await open(page, '/');
      await button(page, 'Nuevo juego').click();
      await expect(dialog(page)).toBeVisible();
      await dialog(page)
        .getByRole('button', { name: 'Cerrar' })
        .screenshot({ path: `${FOLDER}/x-ampliada-${theme}.png` });
    });
  });

  for (const viewport of VIEWPORTS) {
    test.describe(`forms with the save bar, ${viewport.width} px, ${theme}`, () => {
      test.use({ viewport });

      for (const { name, path, show } of FORMS) {
        for (const [place, share] of [
          ['arriba', 0],
          ['abajo', 1],
        ] as const) {
          test(`captura ${name} ${place}`, async ({ page }) => {
            await useTheme(page, theme);
            await open(page, path);
            await show(page);
            await expect(dialog(page)).toBeVisible();
            await scrollTo(dialog(page), share);
            await page.screenshot({
              path: `${FOLDER}/${name}-${place}-${theme}-${viewport.width}.png`,
            });
          });
        }
      }
    });
  }
}
