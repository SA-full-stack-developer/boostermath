import { Page, expect } from '@playwright/test';
import { SEED, openSeeded, test } from './support/backup';
import { closePanel, openPanel, panel } from './support/nav';
import { audit } from './support/own-list';
import { LANGUAGE_KEY, THEMES, useTheme } from './support/visual';

const LANGUAGES = ['es', 'en'] as const;
const VIEWPORTS = [
  { width: 360, height: 740 },
  { width: 1280, height: 800 },
];
const NAMES = {
  es: { Juegos: 'Juegos', Más: 'Más' },
  en: { Juegos: 'Games', Más: 'More' },
};

const showFooter = async (page: Page) => {
  const footer = page.getByRole('contentinfo');
  for (const toggle of await footer.getByRole('button').all()) await toggle.click();
  await footer.scrollIntoViewIfNeeded();
};

const STATES = [
  { name: 'closed panels', show: async () => undefined },
  { name: 'Juegos open', show: (page: Page) => openPanel(page, 'Juegos') },
  { name: 'Más open', show: (page: Page) => openPanel(page, 'Más') },
  { name: 'the footer open', show: showFooter },
];

for (const theme of THEMES) {
  for (const language of LANGUAGES) {
    for (const { width, height } of VIEWPORTS) {
      test.describe(`${theme} ${language} ${width} px`, () => {
        test.use({ viewport: { width, height } });

        for (const { name, show } of STATES) {
          test(`AC12 has no axe violations with ${name}`, async ({ page }) => {
            await useTheme(page, theme);
            await openSeeded(page, '/', { ...SEED, [LANGUAGE_KEY]: language });
            await expect(page.locator('html')).toHaveCSS('color-scheme', theme);
            await show(page);
            await audit(page, width);
          });
        }

        for (const panelName of ['Juegos', 'Más'] as const) {
          test(`AC7 announces ${panelName} as a named dialog with a visible title`, async ({
            page,
          }) => {
            await openSeeded(page, '/', { ...SEED, [LANGUAGE_KEY]: language });
            await openPanel(page, panelName);
            const label = NAMES[language][panelName];
            const dialog = page.getByRole('dialog', { name: label, exact: true });
            await expect(dialog).toBeVisible();
            await expect(dialog.getByRole('heading', { name: label, exact: true })).toBeVisible();
            await expect(panel(page, panelName)).toBeVisible();
            await closePanel(page, panelName);
          });
        }
      });
    }
  }
}
