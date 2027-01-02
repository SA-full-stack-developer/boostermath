import { Locator, Page, expect } from '@playwright/test';
import { open, test } from './support/backup';
import { glyphMargins, paintedMargins, syntheticGlyph } from './support/glyph';
import { button, dialog } from './support/own-list';
import { THEMES, useTheme } from './support/visual';

const WIDTHS = [320, 360, 1280];
const DENSITIES = [1, 2];
const TOLERANCE = 1;

const closeButton = (page: Page) => dialog(page).getByRole('button', { name: 'Cerrar' });

const snapToPixels = (target: Locator) =>
  target.evaluate((element: HTMLElement) => {
    Object.assign(element.style, { position: 'fixed', top: '8px', left: '8px', zIndex: '1' });
  });

const show = async (page: Page, theme: (typeof THEMES)[number], isFocused: boolean) => {
  await useTheme(page, theme);
  await open(page, '/');
  await button(page, 'Nuevo juego').click();
  await expect(dialog(page)).toBeVisible();
  if (isFocused) {
    await page.keyboard.press('Shift+Tab');
    await expect(closeButton(page)).toBeFocused();
  }
  return closeButton(page);
};

for (const density of DENSITIES) {
  for (const width of WIDTHS) {
    for (const theme of THEMES) {
      test.describe(`close button at ${width}px, density ${density}, ${theme} theme`, () => {
        test.use({ viewport: { width, height: 740 }, deviceScaleFactor: density });

        for (const isFocused of [false, true]) {
          const state = isFocused ? 'with focus' : 'without focus';

          test(`5a-16 keeps the icon box centred in the circle ${state}`, async ({ page }) => {
            const close = await show(page, theme, isFocused);
            const circle = await close.boundingBox();
            const icon = await close.locator('svg').boundingBox();
            if (!circle || !icon) throw new Error('the close button is not on the screen');
            expect(
              Math.abs(icon.x + icon.width / 2 - (circle.x + circle.width / 2)),
            ).toBeLessThanOrEqual(TOLERANCE);
            expect(
              Math.abs(icon.y + icon.height / 2 - (circle.y + circle.height / 2)),
            ).toBeLessThanOrEqual(TOLERANCE);
          });

          test(`5a-16 paints the cross at the same whole-pixel distance from the four edges ${state}`, async ({
            page,
          }) => {
            const close = await show(page, theme, isFocused);
            await snapToPixels(close);
            const { left, right, top, bottom } = await paintedMargins(page, close);
            expect([right, top, bottom]).toEqual([left, left, left]);
          });
        }
      });
    }
  }
}

test.describe('the pixel measure', () => {
  test('5a-16 passes a centred glyph and fails one shifted by a pixel', async ({ page }) => {
    const centred = await glyphMargins(page, await syntheticGlyph(page, 0));
    expect([centred.right, centred.top, centred.bottom]).toEqual([
      centred.left,
      centred.left,
      centred.left,
    ]);
    const shifted = await glyphMargins(page, await syntheticGlyph(page, 1));
    expect(shifted.left).not.toBe(shifted.right);
    expect(shifted.top).not.toBe(shifted.bottom);
  });
});
