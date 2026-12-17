import { Page, expect } from '@playwright/test';
import { SEED, openSeeded, test } from './support/backup';
import { closePanel, openPanel } from './support/nav';
import { SCREENS, THEMES, openScreen, useTheme } from './support/visual';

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

const collectSides = (page: Page) =>
  page.evaluate(() => {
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
    const SIDES = ['Top', 'Right', 'Bottom', 'Left'] as const;
    return [...document.querySelectorAll('header, footer, dialog')]
      .flatMap((scope) => [...scope.querySelectorAll('a, button')])
      .filter((element) => element.checkVisibility())
      .flatMap((element) => {
        const style = getComputedStyle(element);
        const name = (element.getAttribute('aria-label') ?? element.textContent ?? '').trim();
        return SIDES.flatMap((side) => {
          const color = style.getPropertyValue(`border-${side.toLowerCase()}-color`);
          const isDrawn =
            style.getPropertyValue(`border-${side.toLowerCase()}-style`) !== 'none' &&
            style.getPropertyValue(`border-${side.toLowerCase()}-width`) !== '0px' &&
            !color.endsWith(', 0)');
          return isDrawn
            ? [
                {
                  control: `${element.tagName.toLowerCase()} ${side} ${name.slice(0, 40)}`,
                  color,
                  background: backgroundBehind(element),
                },
              ]
            : [];
        });
      });
  });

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

const NAV_STATES = [
  { name: 'closed', show: async () => undefined },
  { name: 'with Juegos open', show: (page: Page) => openPanel(page, 'Juegos') },
  { name: 'with Más open', show: (page: Page) => openPanel(page, 'Más') },
];

for (const theme of THEMES) {
  test.describe(`navegación en tema ${theme}`, () => {
    for (const { width, height } of [
      { width: 360, height: 740 },
      { width: 1280, height: 800 },
    ]) {
      for (const { name, show } of NAV_STATES) {
        test(`los bordes de la cabecera, las pestañas y el panel a ${width} px ${name} llegan a ${MIN_RATIO}:1`, async ({
          page,
        }) => {
          await page.setViewportSize({ width, height });
          await useTheme(page, theme);
          await openSeeded(page, '/calendar', SEED);
          await show(page);
          const edges = await collectSides(page);
          expect(edges.length).toBeGreaterThan(0);
          expect(edges.filter(({ control }) => control.includes('Más'))).not.toEqual([]);
          expect(weak(edges)).toEqual([]);
        });

        test(`el foco con Tab en la cabecera a ${width} px ${name} llega a ${MIN_RATIO}:1`, async ({
          page,
        }) => {
          await page.setViewportSize({ width, height });
          await useTheme(page, theme);
          await openSeeded(page, '/calendar', SEED);
          await show(page);
          const edges: Edge[] = [];
          for (let step = 0; step < FOCUSED_STEPS; step++) {
            await page.keyboard.press('Tab');
            edges.push(...(await collectEdges(page, true)));
          }
          expect(edges.length).toBeGreaterThan(0);
          expect(weak(edges)).toEqual([]);
          if (name !== 'closed') await closePanel(page, name.includes('Juegos') ? 'Juegos' : 'Más');
        });
      }
    }

    test(`el borde de los botones del pie plegado llega a ${MIN_RATIO}:1`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 740 });
      await useTheme(page, theme);
      await openSeeded(page, '/', SEED);
      const edges = await collectSides(page);
      expect(edges.filter(({ control }) => control.startsWith('button Bottom'))).not.toEqual([]);
      expect(weak(edges)).toEqual([]);
    });
  });
}
