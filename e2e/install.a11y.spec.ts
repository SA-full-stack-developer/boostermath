import { expect } from '@playwright/test';
import { openSeeded, SEED, test } from './support/backup';
import { IPHONE_SAFARI, installButton, offerInstall, stepsDialog } from './support/install';
import { openMore } from './support/nav';
import { audit } from './support/own-list';
import { LANGUAGE_KEY, THEMES, useTheme } from './support/visual';

for (const theme of THEMES) {
  for (const language of ['es', 'en'] as const) {
    for (const width of [320, 1280]) {
      test.describe(`${theme} ${language} ${width} px`, () => {
        test.use({ viewport: { width, height: 740 } });

        const start = async (page: Parameters<typeof openMore>[0]) => {
          await useTheme(page, theme);
          await openSeeded(page, '/', { ...SEED, [LANGUAGE_KEY]: language });
          await expect(page.locator('html')).toHaveCSS('color-scheme', theme);
          await openMore(page);
        };

        test('[pwa-release] AC8 has no axe violations with «Instalar»', async ({ page }) => {
          await start(page);
          await offerInstall(page);
          const box = await installButton(page).boundingBox();
          expect(box?.height).toBeGreaterThanOrEqual(44);
          await audit(page, width);
        });

        test.describe('iPhone', () => {
          test.use({ userAgent: IPHONE_SAFARI });

          test('[pwa-release] AC10 has no axe violations with the steps', async ({ page }) => {
            await start(page);
            await installButton(page).click();
            await expect(stepsDialog(page)).toBeVisible();
            await audit(page, width);
          });
        });
      });
    }
  }
}
