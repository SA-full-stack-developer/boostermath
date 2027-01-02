import { expect } from '@playwright/test';
import { openSeeded, SEED, test } from './support/backup';
import { chunkWith, mainContent } from './support/chunks';
import { IPHONE_SAFARI, installButton, offerInstall, stepsDialog } from './support/install';
import { moreTab, openMore } from './support/nav';
import { LANGUAGE_KEY } from './support/visual';

const MOBILE = { width: 390, height: 844 };

const STEPS = {
  es: [
    'Abre el menú Compartir de Safari.',
    'Elige «Añadir a pantalla de inicio».',
    'Pulsa «Añadir».',
  ],
  en: ['Open the Share menu in Safari.', 'Choose “Add to Home Screen”.', 'Tap “Add”.'],
};

for (const width of [390, 1280]) {
  test.describe(`${width} px`, () => {
    test.use({ viewport: { width, height: 844 } });

    test('[pwa-release] AC8 AC9 offers «Instalar», opens the browser dialog and drops it', async ({
      page,
    }) => {
      await openSeeded(page, '/');
      await openMore(page);
      await expect(installButton(page)).toHaveCount(0);
      await offerInstall(page);
      await installButton(page).click();
      await expect(page.locator('html')).toHaveAttribute('data-prompted', 'yes');
      await expect(installButton(page)).toHaveCount(0);
    });

    test('[pwa-release] AC8 gives the focus back to «Más» after installing with the keyboard', async ({
      page,
    }) => {
      await openSeeded(page, '/');
      await moreTab(page).focus();
      await page.keyboard.press('Enter');
      await offerInstall(page);
      await installButton(page).focus();
      await page.keyboard.press('Enter');
      await expect(page.locator('html')).toHaveAttribute('data-prompted', 'yes');
      await expect(moreTab(page)).toBeFocused();
      await expect(moreTab(page)).toHaveAttribute('aria-expanded', 'false');
    });

    test('[pwa-release] AC9 drops «Instalar» once installed', async ({ page }) => {
      await openSeeded(page, '/');
      await openMore(page);
      await offerInstall(page);
      await page.evaluate(() => window.dispatchEvent(new Event('appinstalled')));
      await expect(installButton(page)).toHaveCount(0);
    });
  });
}

test.describe('iPhone Safari', () => {
  test.use({ userAgent: IPHONE_SAFARI, viewport: MOBILE });

  for (const language of ['es', 'en'] as const) {
    test(`[pwa-release] AC10 shows the steps in ${language}`, async ({ page }) => {
      await openSeeded(page, '/', { ...SEED, [LANGUAGE_KEY]: language });
      await openMore(page);
      await installButton(page).click();
      await expect(stepsDialog(page).getByRole('listitem')).toHaveText(STEPS[language]);
    });
  }

  test('[pwa-release] AC10 opens and closes the steps with the keyboard', async ({ page }) => {
    await openSeeded(page, '/');
    await moreTab(page).focus();
    await page.keyboard.press('Enter');
    await expect(installButton(page)).toBeVisible();
    await installButton(page).focus();
    await page.keyboard.press('Enter');
    await expect(stepsDialog(page).getByRole('button', { name: 'Cerrar' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(stepsDialog(page)).toHaveCount(0);
    await expect(moreTab(page)).toBeFocused();
  });

  test('[pwa-release] AC10 keeps the steps out of the initial bundle and fetches them ahead', async ({
    page,
  }) => {
    const chunk = chunkWith('common.install.share');
    expect(mainContent()).not.toContain('common.install.share');
    const fetched = page.waitForResponse((response) => response.url().endsWith(chunk));
    await openSeeded(page, '/');
    await fetched;
    await page.context().setOffline(true);
    await openMore(page);
    await installButton(page).click();
    await expect(stepsDialog(page).getByRole('listitem')).toHaveText(STEPS.es);
  });

  test('[pwa-release] AC9 offers nothing in an app opened in its own window', async ({ page }) => {
    await page.addInitScript(() => {
      const match = window.matchMedia.bind(window);
      window.matchMedia = (query) =>
        query === '(display-mode: standalone)' ? match('all') : match(query);
    });
    await openSeeded(page, '/');
    await openMore(page);
    await expect(installButton(page)).toHaveCount(0);
  });

  test.describe('before the app starts', () => {
    test.use({ javaScriptEnabled: false });

    test('[pwa-release] AC10 the prerendered page offers nothing', async ({ page }) => {
      await page.goto('/');
      await expect(page.getByRole('button', { name: 'Instalar', includeHidden: true })).toHaveCount(
        0,
      );
    });
  });
});

for (const [name, userAgent] of [
  ['Chrome on iPhone', IPHONE_SAFARI.replace('Version/18.0', 'Version/18.0 CriOS/140.0')],
  ['Safari on iPad', IPHONE_SAFARI.replace('(iPhone; CPU iPhone OS', '(iPad; CPU OS')],
  ['Firefox', 'Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0'],
  ['Android', 'Mozilla/5.0 (Linux; Android 15) Chrome/140.0 Mobile Safari/537.36'],
]) {
  test.describe(name, () => {
    test.use({ userAgent, viewport: MOBILE });

    test(`[pwa-release] AC10 offers nothing on ${name}`, async ({ page }) => {
      await openSeeded(page, '/');
      await openMore(page);
      await expect(installButton(page)).toHaveCount(0);
    });
  });
}
