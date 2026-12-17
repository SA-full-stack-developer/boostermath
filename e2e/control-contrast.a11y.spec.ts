import { Page, expect } from '@playwright/test';
import { test } from './support/backup';
import { SCREENS, THEMES, openScreen } from './support/visual';

const MIN_RATIO = 3;
const FOCUSED_STEPS = 12;
const CONTROL_SCREENS = [SCREENS[0], SCREENS[2]];

interface Edge {
  control: string;
  color: string | null;
  background: string;
}

const channels = (color: string) => {
  const [red, green, blue, alpha = 1] = (color.match(/[\d.]+/g) ?? []).map(Number);
  return { red, green, blue, alpha };
};

const luminance = (color: string) => {
  const { red, green, blue } = channels(color);
  const [r, g, b] = [red, green, blue].map((value) => {
    const unit = value / 255;
    return unit <= 0.03928 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const ratio = (first: string, second: string) => {
  const [light, dark] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
};

const collectEdges = (page: Page, isFocus: boolean) =>
  page.evaluate((isFocused) => {
    const isOpaque = (color: string) => {
      const parts = color.match(/[\d.]+/g) ?? [];
      return parts.length === 3 || Number(parts[3]) === 1;
    };
    const backgroundBehind = (element: Element) => {
      for (let node = element.parentElement; node; node = node.parentElement) {
        const color = getComputedStyle(node).backgroundColor;
        if (isOpaque(color)) return color;
      }
      return getComputedStyle(document.documentElement).backgroundColor;
    };
    const describe = (element: Element) =>
      `${element.tagName.toLowerCase()} ${(element.getAttribute('aria-label') ?? element.textContent ?? '').trim().slice(0, 40)}`;
    const toEdge = (element: Element, color: string | null) => ({
      control: describe(element),
      color,
      background: backgroundBehind(element),
    });
    if (isFocused) {
      const element = document.activeElement;
      if (!element || element === document.body || !element.matches(':focus-visible')) return [];
      const style = getComputedStyle(element);
      return style.outlineStyle === 'none' || style.outlineWidth === '0px'
        ? [toEdge(element, null)]
        : [toEdge(element, style.outlineColor)];
    }
    return [
      ...document.querySelectorAll(
        'button, select, input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"]):not([type="file"])',
      ),
    ]
      .filter((element) => element.checkVisibility())
      .filter((element) => {
        const style = getComputedStyle(element);
        return style.borderTopStyle !== 'none' && style.borderTopWidth !== '0px';
      })
      .map((element) => toEdge(element, getComputedStyle(element).borderTopColor));
  }, isFocus);

const weak = (edges: Edge[]) =>
  edges
    .map(({ control, color, background }) => ({
      control,
      color,
      background,
      ratio: color === null ? 0 : Math.round(ratio(color, background) * 100) / 100,
    }))
    .filter((edge) => edge.ratio < MIN_RATIO);

for (const theme of THEMES) {
  test.describe(`tema ${theme}`, () => {
    for (const screen of CONTROL_SCREENS) {
      test(`el borde de cada control de ${screen.name} llega a ${MIN_RATIO}:1`, async ({
        page,
      }) => {
        await openScreen(page, screen, theme);
        const edges = await collectEdges(page, false);
        expect(edges.length).toBeGreaterThan(0);
        expect(weak(edges)).toEqual([]);
      });

      test(`el foco con Tab en ${screen.name} llega a ${MIN_RATIO}:1`, async ({ page }) => {
        await openScreen(page, screen, theme);
        const edges: Edge[] = [];
        for (let step = 0; step < FOCUSED_STEPS; step++) {
          await page.keyboard.press('Tab');
          edges.push(...(await collectEdges(page, true)));
        }
        expect(edges.length).toBeGreaterThan(0);
        expect(weak(edges)).toEqual([]);
      });
    }
  });
}
