import { Page, expect, test } from '@playwright/test';
import { OWN_COLLECTION, openCollections } from './support/collections';
import { button, dialog } from './support/own-list';
import { THEMES, useTheme } from './support/visual';

const FOLDER = '02-DOCS/wiki/sdd/verifications/coleccion-expansiones';
const SCREENS = [
  ['movil', { width: 360, height: 800 }],
  ['escritorio', { width: 1280, height: 900 }],
] as const;

const SHOTS = {
  colecciones: async (page: Page) => {
    await openCollections(page, '/?juego=mio');
    await button(page, 'Colecciones').click();
    await expect(button(page, `Editar ${OWN_COLLECTION}`)).toBeVisible();
  },
  formulario: async (page: Page) => {
    await openCollections(page, '/juegos/mio/propia/');
    await button(page, 'Editar expansión').click();
    await dialog(page)
      .getByRole('combobox', { name: 'Colección', exact: true })
      .selectOption('new:collection');
  },
  calculadora: async (page: Page) => {
    await openCollections(page, '/tools');
    await page.getByRole('button', { name: /^Expansión / }).click();
    await expect(page.getByRole('listbox')).toBeVisible();
  },
};

for (const [screen, viewport] of SCREENS) {
  for (const theme of THEMES) {
    test.describe(`${screen}, ${theme}`, () => {
      test.use({ viewport });

      for (const [name, show] of Object.entries(SHOTS)) {
        test(`captura ${name}`, async ({ page }) => {
          await useTheme(page, theme);
          await show(page);
          await page.screenshot({ path: `${FOLDER}/${name}-${theme}-${screen}.png` });
        });
      }
    });
  }
}
