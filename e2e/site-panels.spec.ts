import { Page, expect } from '@playwright/test';
import { open, openSeeded, test } from './support/backup';
import {
  chooseLanguage,
  chooseTheme,
  closePanel,
  mainNav,
  openPanel,
  openTools,
  panel,
  tab,
} from './support/nav';

const NAMES = ['Juegos', 'Más'] as const;
const VIEWS = [
  { name: 360, height: 740, isMobile: true },
  { name: 1280, height: 800, isMobile: false },
];
const TABS_TO_LEAVE = 12;

const title = (page: Page) => page.getByRole('heading', { level: 1 });
const isModal = (page: Page, name: 'Juegos' | 'Más') =>
  panel(page, name).evaluate((dialog) => dialog.matches(':modal'));
const isInside = (page: Page, name: 'Juegos' | 'Más') => panel(page, name).locator(':focus');
const isTrapped = (page: Page, name: 'Juegos' | 'Más') =>
  panel(page, name).evaluate(
    (dialog) => document.activeElement === document.body || dialog.contains(document.activeElement),
  );
const hasLeftPanels = (page: Page) =>
  page.evaluate(() => !document.activeElement?.closest('app-nav-panel'));
const expectClosed = async (page: Page, name: 'Juegos' | 'Más') => {
  await expect(tab(page, name)).toHaveAttribute('aria-expanded', 'false');
  await expect(panel(page, name)).toBeHidden();
};

for (const { name: width, height, isMobile } of VIEWS) {
  test.describe(`${width} px`, () => {
    test.use({ viewport: { width, height } });

    for (const name of NAMES) {
      test(`AC4 opens ${name} with Enter and Space and moves the focus inside`, async ({
        page,
      }) => {
        await openSeeded(page, '/');
        for (const key of ['Enter', 'Space']) {
          await tab(page, name).focus();
          await page.keyboard.press(key);
          await expect(tab(page, name)).toHaveAttribute('aria-expanded', 'true');
          await expect(panel(page, name)).toBeVisible();
          await expect(isInside(page, name)).toHaveCount(1);
          await page.keyboard.press('Escape');
          await expectClosed(page, name);
        }
      });

      test(`AC5 closes ${name} with Escape and gives the focus back to its button`, async ({
        page,
      }) => {
        await openSeeded(page, '/');
        await openPanel(page, name);
        await page.keyboard.press('Escape');
        await expectClosed(page, name);
        await expect(tab(page, name)).toBeFocused();
      });

      test(`AC5 closes ${name} with Close and gives the focus back to its button`, async ({
        page,
      }) => {
        await openSeeded(page, '/');
        await openPanel(page, name);
        await closePanel(page, name);
        await expect(panel(page, name)).toBeHidden();
        await expect(tab(page, name)).toBeFocused();
      });

      test(`AC4 choosing a destination in ${name} closes it and lands on the title`, async ({
        page,
      }) => {
        await openSeeded(page, '/');
        await openPanel(page, name);
        const link = panel(page, name).getByRole('link', {
          name: name === 'Juegos' ? 'Mi juego' : 'Calendario',
          exact: true,
        });
        await link.click();
        await expect(page).toHaveURL(name === 'Juegos' ? /\/juegos\/mio$/ : /\/calendar$/);
        await expectClosed(page, name);
        await expect(title(page)).toBeFocused();
      });

      if (isMobile) {
        test(`AC7 ${name} is modal and keeps the focus inside`, async ({ page }) => {
          await openSeeded(page, '/');
          await openPanel(page, name);
          expect(await isModal(page, name)).toBe(true);
          for (let step = 0; step < TABS_TO_LEAVE; step++) {
            await page.keyboard.press('Tab');
            expect(await isTrapped(page, name)).toBe(true);
          }
          for (let step = 0; step < 3; step++) {
            await page.keyboard.press('Shift+Tab');
            expect(await isTrapped(page, name)).toBe(true);
          }
          await expect(
            page.getByRole('main').getByRole('link').first().click({ timeout: 1000 }),
          ).rejects.toThrow();
          await expect(tab(page, name)).toHaveAttribute('aria-expanded', 'true');
        });

        test(`AC5 closes ${name} when the shaded area is tapped`, async ({ page }) => {
          await openSeeded(page, '/');
          await openPanel(page, name);
          await page.mouse.click(width / 2, 20);
          await expectClosed(page, name);
          await expect(tab(page, name)).toBeFocused();
        });
      } else {
        test(`AC7 ${name} is a plain drop-down without a modal`, async ({ page }) => {
          await openSeeded(page, '/');
          await openPanel(page, name);
          expect(await isModal(page, name)).toBe(false);
          await expect(panel(page, name)).not.toHaveAttribute('aria-modal');
        });

        for (const key of ['Tab', 'Shift+Tab']) {
          test(`AC6 ${name} closes when ${key} takes the focus out and keeps it somewhere`, async ({
            page,
          }) => {
            await openSeeded(page, '/');
            await openPanel(page, name);
            for (let step = 0; step < TABS_TO_LEAVE; step++) {
              await page.keyboard.press(key);
              if (await hasLeftPanels(page)) break;
            }
            await expectClosed(page, name);
            expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe('BODY');
          });
        }

        test(`AC6 ${name} closes when the page is clicked`, async ({ page }) => {
          await openSeeded(page, '/');
          await openPanel(page, name);
          await page.mouse.click(20, 500);
          await expectClosed(page, name);
        });
      }
    }

    if (!isMobile) {
      test('AC4 keeps one panel open at a time', async ({ page }) => {
        await openSeeded(page, '/');
        await openPanel(page, 'Juegos');
        await tab(page, 'Más').click();
        await expect(tab(page, 'Más')).toHaveAttribute('aria-expanded', 'true');
        await expect(tab(page, 'Juegos')).toHaveAttribute('aria-expanded', 'false');
        await expect(mainNav(page).locator('[aria-expanded="true"]')).toHaveCount(1);
      });
    }

    test('AC8 makes the skip link the first Tab and sends the focus to the title', async ({
      page,
    }) => {
      await openSeeded(page, '/');
      await page.keyboard.press('Tab');
      const skip = page.getByRole('link', { name: 'Saltar al contenido' });
      await expect(skip).toBeFocused();
      expect((await skip.boundingBox())?.width).toBeGreaterThan(40);
      await page.keyboard.press('Enter');
      await expect(title(page)).toBeFocused();
    });

    test('AC13 keeps the theme and the language after reloading, without a flash', async ({
      page,
    }) => {
      await open(page, '/');
      await chooseTheme(page);
      await expect(page.locator('html')).toHaveCSS('color-scheme', 'light');
      const bundles = /\.js$/;
      await page.route(bundles, (route) => route.abort());
      await page.reload();
      const toggles = page.locator('[data-theme-toggle]');
      await expect(toggles).toHaveCount(2);
      for (const toggle of await toggles.all()) {
        await expect(toggle).toHaveAttribute('aria-pressed', 'false');
      }
      await expect(page.locator('html')).toHaveCSS('color-scheme', 'light');
      await page.unroute(bundles);
      await open(page, '/');
      await expect(page.locator('html')).toHaveCSS('color-scheme', 'light');
      await chooseLanguage(page, 'en');
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      await expect(page.locator('html')).toHaveCSS('color-scheme', 'light');
    });

    test('AC13 warns when the theme cannot be saved', async ({ page }) => {
      await page.addInitScript(() => {
        Storage.prototype.setItem = () => {
          throw new DOMException('full', 'QuotaExceededError');
        };
      });
      await open(page, '/');
      await chooseTheme(page);
      await expect(
        page.getByText('No se ha podido guardar el tema en este navegador.'),
      ).toBeVisible();
    });

    test('AC4 opens the tools from More and gives the focus back to More', async ({ page }) => {
      await open(page, '/');
      await openTools(page);
      await expect(page.getByRole('dialog', { name: 'Herramientas' })).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog', { name: 'Herramientas' })).toBeHidden();
      await expect(tab(page, 'Más')).toBeFocused();
    });
  });
}

for (const [width, isModalExpected] of [
  [1023, true],
  [1024, false],
] as const) {
  test(`AC14 at ${width} px More ${isModalExpected ? 'is' : 'is not'} a modal`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 720 });
    await openSeeded(page, '/');
    await openPanel(page, 'Más');
    expect(await isModal(page, 'Más')).toBe(isModalExpected);
  });
}

test.describe('AC19 reduced motion and no custom font', () => {
  test.use({ reducedMotion: 'reduce', viewport: { width: 360, height: 740 } });

  test('opens a panel without any transition', async ({ page }) => {
    await openSeeded(page, '/');
    await openPanel(page, 'Más');
    const timing = await panel(page, 'Más').evaluate((dialog) => {
      const { transitionDuration, animationDuration } = getComputedStyle(dialog);
      return { transitionDuration, animationDuration };
    });
    expect(timing).toEqual({ transitionDuration: '0s', animationDuration: '0s' });
  });

  test('reads with the system font when the custom one is missing', async ({ page }) => {
    await page.route('**/*.woff2', (route) => route.abort());
    await openSeeded(page, '/');
    const brand = page.getByRole('banner').getByRole('link', { name: 'BoosterMath' });
    await expect(brand).toBeVisible();
    await expect(mainNav(page).getByRole('link', { name: 'Favoritos' })).toBeVisible();
    expect(await brand.evaluate((link) => getComputedStyle(link).fontFamily)).toContain(
      'system-ui',
    );
    expect(
      await page.evaluate(() => [...document.fonts].filter(({ status }) => status === 'loaded')),
    ).toEqual([]);
  });
});
