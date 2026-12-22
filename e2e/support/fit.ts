import { Locator, Page, expect } from '@playwright/test';

const TAP = 44;
export const NARROW_WIDTHS = [320, 360];

const WIDE_FONT = `
  :root { --font-family: Verdana, 'DejaVu Sans', sans-serif !important }
  * { letter-spacing: 0.12em !important; word-spacing: 0.16em !important }
`;

export const useWideFont = (page: Page) => page.addStyleTag({ content: WIDE_FONT });

const overflowing = (locator: Locator) =>
  locator.evaluateAll((elements) =>
    elements
      .flatMap((element) => [element, ...element.querySelectorAll('*')])
      .filter((node) => node.clientWidth > 0 && node.scrollWidth > node.clientWidth + 1)
      .map((node) => node.textContent?.trim()),
  );

export const expectFits = async (page: Page, width: number, texts: Locator[]) => {
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    width,
  );
  for (const locator of texts) {
    await expect(locator.first()).toBeVisible();
    expect(await overflowing(locator)).toEqual([]);
  }
};

export const boxOf = async (locator: Locator) => {
  const box = await locator.boundingBox();
  if (!box) throw new Error(`${locator} is not on the screen`);
  return box;
};

export const expectTapTarget = async (locator: Locator) => {
  await expect(locator.first()).toBeVisible();
  for (const element of await locator.all()) {
    const box = await boxOf(element);
    expect(box.width).toBeGreaterThanOrEqual(TAP);
    expect(box.height).toBeGreaterThanOrEqual(TAP);
  }
};

export const expectNoTruncation = async (locator: Locator) => {
  await expect(locator.first()).toBeVisible();
  const truncating = await locator.evaluateAll((elements) =>
    elements
      .flatMap((element) => [element, ...element.querySelectorAll('*')])
      .filter((node) => {
        const style = getComputedStyle(node);
        return (
          style.textOverflow === 'ellipsis' ||
          (style.webkitLineClamp !== 'none' && style.webkitLineClamp !== '')
        );
      })
      .map((node) => node.tagName),
  );
  expect(truncating).toEqual([]);
};
