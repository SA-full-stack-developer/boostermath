import { Page, expect } from '@playwright/test';
import { open, test } from './support/backup';
import { packLink } from './support/home';
import { openPanel } from './support/nav';
import {
  cardAnimations,
  cards,
  cut,
  dragWithMouse,
  motionButton,
  openPack,
  packButton,
} from './support/opening';
import { FIRST, WITHOUT_LOGO } from './support/packs';
import { THEMES, useTheme } from './support/visual';

const FOLDER = '02-DOCS/wiki/sdd/verifications/visual-review-open';
const DESKTOP = 1024;
const VIEWPORTS = [
  { name: '360', size: { width: 360, height: 740 } },
  { name: '1280', size: { width: 1280, height: 800 } },
];
const PACKS = [
  { name: 'sobre-con-logo', pack: FIRST },
  { name: 'sobre-sin-logo', pack: WITHOUT_LOGO },
];

const freeze = (page: Page, animation: string, time: number) =>
  page.addInitScript(
    ([part, at]) => {
      const original = window.setTimeout;
      window.setTimeout = ((handler: TimerHandler, delay?: number) =>
        delay === 550 || delay === 2000 ? 0 : original(handler, delay)) as typeof setTimeout;
      document.addEventListener(
        'animationstart',
        ({ animationName }) => {
          if (!animationName.includes(part as string)) return;
          for (const running of document.getAnimations()) {
            if (!(running as CSSAnimation).animationName?.includes(part as string)) continue;
            running.pause();
            running.currentTime = at as number;
          }
        },
        true,
      );
    },
    [animation, time] as const,
  );

const show = async (page: Page, pack: string) => {
  await open(page, '/');
  await openPack(page, packLink(page, pack));
  await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode())));
};

for (const { name: width, size } of VIEWPORTS) {
  test.describe(`${width} px`, () => {
    test.use({ viewport: size, reducedMotion: 'no-preference' });

    for (const theme of THEMES) {
      test.describe(theme, () => {
        const file = (name: string) => `${FOLDER}/${name}-${theme}-${width}.png`;

        test.beforeEach(({ page }) => useTheme(page, theme));

        for (const { name, pack } of PACKS) {
          test(`captura ${name}`, async ({ page }) => {
            await show(page, pack);
            await page.screenshot({ path: file(name) });
          });
        }

        test('captura deslizamiento a medias', async ({ page }) => {
          await show(page, FIRST);
          await dragWithMouse(page, 0.5);
          await page.screenshot({ path: file('deslizamiento') });
        });

        test('captura corte a medias', async ({ page }) => {
          await freeze(page, 'pack-dialog', 220);
          await show(page, FIRST);
          await packButton(page).click();
          await expect(packButton(page)).toHaveAttribute('aria-disabled', 'true');
          await page.screenshot({ path: file('corte') });
        });

        test('captura reparto a medias', async ({ page }) => {
          await freeze(page, 'expansion-page-deal', 300);
          await show(page, FIRST);
          await cut(page);
          await expect(cards(page).first()).toBeVisible();
          await expect.poll(() => cardAnimations(page)).toBeGreaterThan(0);
          await expect(page.getByRole('dialog')).toHaveCount(0);
          await page.screenshot({ path: file('reparto') });
        });

        test('captura cartas colocadas', async ({ page }) => {
          await show(page, FIRST);
          await cut(page);
          await expect(cards(page).first()).toBeVisible();
          await expect.poll(() => cardAnimations(page)).toBe(0);
          await page.waitForLoadState('networkidle');
          await page.screenshot({ path: file('cartas') });
        });

        test('captura ajuste sin animaciones', async ({ page }) => {
          await open(page, '/');
          if (size.width < DESKTOP) await openPanel(page, 'Más');
          await motionButton(page).click();
          await expect(motionButton(page)).toHaveAttribute('aria-pressed', 'false');
          await page.screenshot({ path: file('ajuste') });
        });
      });
    }
  });
}
