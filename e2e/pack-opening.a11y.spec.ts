import { Page, expect } from '@playwright/test';
import { open, test } from './support/backup';
import { packLink } from './support/home';
import { chooseLanguage, openPanel } from './support/nav';
import { motionButton, openPack } from './support/opening';
import { audit } from './support/own-list';
import { FIRST } from './support/packs';
import { THEMES, useTheme } from './support/visual';

const LANGUAGES = ['es', 'en'] as const;
const VIEWPORTS = [
  { width: 360, height: 640 },
  { width: 1280, height: 800 },
];
const DESKTOP = 1024;

const showSetting = async (page: Page, width: number) => {
  if (width < DESKTOP) await openPanel(page, 'Más');
  await expect(motionButton(page)).toBeVisible();
};

test.use({ reducedMotion: 'no-preference' });

for (const theme of THEMES) {
  for (const viewport of VIEWPORTS) {
    for (const language of LANGUAGES) {
      test.describe(`${theme} ${language} at ${viewport.width} px`, () => {
        test.use({ viewport });

        test.beforeEach(async ({ page }) => {
          await useTheme(page, theme);
          await open(page, '/');
          await chooseLanguage(page, language);
          await expect(page.locator('html')).toHaveAttribute('lang', language);
          await expect(page.locator('html')).toHaveCSS('color-scheme', theme);
        });

        test('the open pack passes the audit', async ({ page }) => {
          await openPack(page, packLink(page, FIRST));
          await audit(page, viewport.width);
        });

        test('the setting passes the audit off and on', async ({ page }) => {
          await showSetting(page, viewport.width);
          await audit(page, viewport.width);
          await motionButton(page).click();
          await expect(motionButton(page)).toHaveAttribute('aria-pressed', 'false');
          await audit(page, viewport.width);
        });
      });
    }
  }
}
