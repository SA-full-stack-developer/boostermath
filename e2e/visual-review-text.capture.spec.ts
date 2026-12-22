import { Page, expect, test } from '@playwright/test';
import { open } from './support/backup';
import { button, dialog } from './support/own-list';
import { LANGUAGE_KEY, THEMES, Theme, useTheme } from './support/visual';

type Language = 'es' | 'en';
const FOLDER = '02-DOCS/wiki/sdd/verifications/visual-review-text';
const OLD_KEY = 'boostermath.v1.cal';
const SCREENS = [
  { width: 320, height: 640 },
  { width: 360, height: 740 },
  { width: 1280, height: 800 },
];
const INDEX = /^(En esta página|On this page)$/;

const SHOTS = {
  datos: (page: Page) => open(page, '/data'),
  'datos-copia-antigua': async (page: Page) => {
    await page.addInitScript((key) => localStorage.setItem(key, '{}'), OLD_KEY);
    await open(page, '/data');
  },
  'datos-confirmacion': async (page: Page) => {
    await open(page, '/data');
    await button(page, 'Restablecer todas las expansiones')
      .or(button(page, 'Reset all expansions'))
      .click();
    await expect(dialog(page)).toBeVisible();
  },
  faq: (page: Page) => open(page, '/faq/'),
  glosario: (page: Page) => open(page, '/glosario/'),
  'glosario-salto': async (page: Page) => {
    await open(page, '/glosario/');
    const link = page.getByRole('navigation', { name: INDEX }).getByRole('link').nth(8);
    const target = (await link.getAttribute('href'))?.split('#')[1] ?? '';
    await link.click();
    await expect(page.locator(`[id="${target}"]`)).toBeFocused();
  },
  metodologia: (page: Page) => open(page, '/metodologia/'),
  'aviso-legal': (page: Page) => open(page, '/aviso-legal/'),
  calculadora: (page: Page) => open(page, '/calculadora/'),
};

for (const { width, height } of SCREENS) {
  for (const theme of THEMES) {
    for (const language of ['es', 'en'] as Language[]) {
      test.describe(`text ${width} px, ${theme}, ${language}`, () => {
        test.use({ viewport: { width, height } });
        for (const [name, show] of Object.entries(SHOTS)) {
          test(`captura ${name}`, async ({ page }) => {
            await useTheme(page, theme as Theme);
            await page.addInitScript(
              ([key, value]) => localStorage.setItem(key, JSON.stringify({ v: 1, data: value })),
              [LANGUAGE_KEY, language],
            );
            await show(page);
            await page.screenshot({
              path: `${FOLDER}/${name}-${theme}-${width}-${language}.png`,
              fullPage: name !== 'datos-confirmacion',
            });
          });
        }
      });
    }
  }
}
