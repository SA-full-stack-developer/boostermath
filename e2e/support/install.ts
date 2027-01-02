import { Page, expect } from '@playwright/test';
import { morePanel } from './nav';

export const IPHONE_SAFARI =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';

export const installButton = (page: Page) =>
  morePanel(page).getByRole('button', { name: /^(Instalar|Install)$/ });

export const stepsDialog = (page: Page) =>
  page.getByRole('dialog', { name: /^(Instalar BoosterMath|Install BoosterMath)$/ });

export const offerInstall = (page: Page) =>
  expect(async () => {
    await page.evaluate(() => {
      const offer = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
        prompt: async () => {
          document.documentElement.dataset['prompted'] = 'yes';
        },
      });
      window.dispatchEvent(offer);
    });
    await expect(installButton(page)).toBeVisible({ timeout: 500 });
  }).toPass();
