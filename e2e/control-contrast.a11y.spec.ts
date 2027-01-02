import { Page, expect } from '@playwright/test';
import { SEED, openSeeded, test } from './support/backup';
import { openFindings } from './support/card';
import { gamePicker, packLink } from './support/home';
import { closeMore, openMore, openTools } from './support/nav';
import { cancelButton, motionButton, openPack, openingDialog } from './support/opening';
import { FIRST, FIRST_SHOWN, OWN_GAME, library } from './support/packs';
import { SCREENS, THEMES, VERDICTS, openScreen, useTheme } from './support/visual';

const MIN_RATIO = 3;
const FOCUSED_STEPS = 12;
const NOTES_SCREEN = {
  name: 'observaciones',
  path: '/juegos/mio/propia/',
  isDialog: true,
  show: async (page: Page) => {
    await openFindings(page, VERDICTS[0].product, 0);
    await expect(
      page.getByRole('dialog').getByRole('textbox', { name: 'Observaciones (opcional)' }),
    ).toBeVisible();
  },
};
const TOOLS = SCREENS[3];
const CONTROL_SCREENS = [SCREENS[0], SCREENS[2], NOTES_SCREEN, TOOLS];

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
      `${element.tagName.toLowerCase()} ${(element.getAttribute('aria-label') ?? `${element.querySelector('img')?.alt ?? ''} ${element.textContent}`).trim().slice(0, 40)}`;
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
        'button, select, textarea, input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"]):not([type="file"])',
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
        const name = (
          element.getAttribute('aria-label') ??
          `${element.querySelector('img')?.alt ?? ''} ${element.textContent}`
        ).trim();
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
        if (screen === NOTES_SCREEN)
          expect(edges.map(({ control }) => control)).toContainEqual(
            expect.stringMatching(/^textarea/),
          );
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

for (const theme of THEMES) {
  test(`el foco del primer tipo de cambio llega a ${MIN_RATIO}:1 en tema ${theme}`, async ({
    page,
  }) => {
    await useTheme(page, theme);
    await openSeeded(page, TOOLS.path, SEED);
    await openTools(page);
    const tools = page.getByRole('main');
    await tools.getByRole('combobox', { name: 'Moneda' }).focus();
    await page.keyboard.press('Tab');
    await expect(tools.getByRole('textbox', { name: 'CNY', exact: true })).toBeFocused();
    const edges = await collectEdges(page, true);
    expect(edges).toHaveLength(1);
    expect(weak(edges)).toEqual([]);
  });
}

const NAV_STATES = [
  { name: 'closed', show: async () => undefined },
  { name: 'with Más open', show: (page: Page) => openMore(page) },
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
          if (name !== 'closed') await closeMore(page);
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

const MIN_TEXT_RATIO = 4.5;
const CARD = SCREENS[1];

const collectBoxes = (page: Page) =>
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
    return [
      ...document.querySelectorAll('app-product-item [role="group"], app-finding-summary > div'),
    ]
      .filter((element) => element.checkVisibility() && !element.closest('[inert]'))
      .map((element) => ({
        control: `${element.tagName.toLowerCase()} ${(element.getAttribute('aria-label') ?? `${element.querySelector('img')?.alt ?? ''} ${element.textContent}`).trim().slice(0, 40)}`,
        color: getComputedStyle(element).borderTopColor,
        background: backgroundBehind(element),
      }));
  });

const collectPlates = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('app-product-item [role="group"]:not([inert]) h2')].map(
      (heading) => ({
        control: heading.textContent?.trim() ?? '',
        color: getComputedStyle(heading).color,
        background: getComputedStyle(heading.parentElement as Element).backgroundColor,
      }),
    ),
  );

const flipFirst = async (page: Page) => {
  await page
    .getByRole('button', { name: /^(Ver el reverso de|Show the back of) / })
    .first()
    .click();
  await expect(
    page.getByRole('button', { name: /^(Ver el anverso de|Show the front of) / }).first(),
  ).toBeFocused();
};

for (const theme of THEMES) {
  test.describe(`carta en tema ${theme}`, () => {
    test.use({ reducedMotion: 'reduce' });

    test(`los bordes de la carta, sus marcas y el giro llegan a ${MIN_RATIO}:1`, async ({
      page,
    }) => {
      await openScreen(page, CARD, theme);
      const edges = [...(await collectEdges(page, false)), ...(await collectBoxes(page))];
      expect(edges.length).toBeGreaterThan(VERDICTS.length * 4);
      expect(weak(edges)).toEqual([]);
    });

    test(`el reverso y su resumen llegan a ${MIN_RATIO}:1`, async ({ page }) => {
      await openScreen(page, CARD, theme);
      await flipFirst(page);
      const edges = [...(await collectEdges(page, false)), ...(await collectBoxes(page))];
      expect(edges.some(({ control }) => control.startsWith('app-finding-summary'))).toBe(false);
      expect(edges.some(({ control }) => control.startsWith('div Añadir hallazgo'))).toBe(true);
      expect(weak(edges)).toEqual([]);
    });

    test(`el modal de hallazgos y su X llegan a ${MIN_RATIO}:1`, async ({ page }) => {
      await openScreen(page, CARD, theme);
      await flipFirst(page);
      await page
        .getByRole('button', { name: /^(Añadir hallazgo|Add finding)$/ })
        .first()
        .click();
      await expect(page.getByRole('dialog')).toBeVisible();
      const edges = await collectEdges(page, false);
      const cross = await page
        .getByRole('dialog')
        .getByRole('button', { name: 'Cerrar' })
        .evaluate((element) => ({
          color: getComputedStyle(element).color,
          background: getComputedStyle(element.closest('dialog') ?? element).backgroundColor,
        }));
      expect(ratio(cross.color, cross.background)).toBeGreaterThanOrEqual(MIN_RATIO);
      expect(weak(edges)).toEqual([]);
    });

    test(`el foco con Tab en la carta llega a ${MIN_RATIO}:1`, async ({ page }) => {
      await openScreen(page, CARD, theme);
      const card = page
        .getByRole('listitem')
        .filter({ has: page.getByRole('heading', { name: VERDICTS[0].product }) });
      await card.getByRole('textbox').focus();
      const edges: Edge[] = [];
      for (let step = 0; step < 5; step++) {
        await page.keyboard.press('Tab');
        edges.push(...(await collectEdges(page, true)));
      }
      await flipFirst(page);
      await page.keyboard.press('Tab');
      edges.push(...(await collectEdges(page, true)));
      expect(edges.length).toBeGreaterThan(5);
      expect(weak(edges)).toEqual([]);
    });

    test(`el texto de la placa llega a ${MIN_TEXT_RATIO}:1 en los cuatro tonos`, async ({
      page,
    }) => {
      await openScreen(page, CARD, theme);
      const plates = await collectPlates(page);
      expect(plates).toHaveLength(VERDICTS.length);
      const weakText = plates
        .map(({ control, color, background }) => ({
          control,
          color,
          background,
          ratio: ratio(color, background),
        }))
        .filter(({ ratio: value }) => value < MIN_TEXT_RATIO);
      expect(weakText).toEqual([]);
    });
  });
}

for (const theme of THEMES) {
  test.describe(`sobres en tema ${theme}`, () => {
    test(`el selector de juegos y el foco del sobre llegan a ${MIN_RATIO}:1`, async ({ page }) => {
      await useTheme(page, theme);
      await openSeeded(page, '/', library());
      const games = gamePicker(page).getByRole('button');
      const edges = await collectEdges(page, false);
      expect(edges.filter(({ control }) => control.includes(OWN_GAME))).toHaveLength(1);
      expect(edges.filter(({ control }) => control.includes('Pokémon'))).toHaveLength(1);
      expect(weak(edges)).toEqual([]);
      await games.first().focus();
      const focused: Edge[] = [];
      for (let step = 0; step < FOCUSED_STEPS; step++) {
        await page.keyboard.press('Tab');
        focused.push(...(await collectEdges(page, true)));
      }
      expect(focused.filter(({ control }) => control.includes(FIRST_SHOWN))).not.toEqual([]);
      expect(weak(focused)).toEqual([]);
    });

    test(`el borde del sobre vacío llega a ${MIN_RATIO}:1`, async ({ page }) => {
      await useTheme(page, theme);
      await openSeeded(page, '/favorites', {});
      const borders = await page.getByRole('region', { name: 'Sobre vacío' }).evaluate((region) =>
        [...region.querySelectorAll('*')]
          .filter((element) => getComputedStyle(element).borderTopStyle === 'dashed')
          .map((element) => ({
            control: 'sobre vacío',
            color: getComputedStyle(element).borderTopColor,
            background: getComputedStyle(document.body).backgroundColor,
          })),
      );
      expect(borders).toHaveLength(1);
      expect(weak(borders)).toEqual([]);
    });
  });
}

const overPage = (page: Page) =>
  openingDialog(page).evaluate((dialog) => {
    const channelsOf = (color: string) => (color.match(/[\d.]+/g) ?? []).map(Number);
    const [red, green, blue, alpha] = channelsOf(getComputedStyle(dialog).backgroundColor);
    const behind = channelsOf(getComputedStyle(document.body).backgroundColor);
    const mixed = [red, green, blue].map((value, index) =>
      Math.round(value * alpha + behind[index] * (1 - alpha)),
    );
    return `rgb(${mixed.join(', ')})`;
  });

for (const theme of THEMES) {
  test.describe(`apertura en tema ${theme}`, () => {
    test.use({ reducedMotion: 'no-preference' });

    test(`el ajuste sin animaciones llega a ${MIN_RATIO}:1 apagado y encendido`, async ({
      page,
    }) => {
      await useTheme(page, theme);
      await openSeeded(page, '/calendar', SEED);
      const borders = async () =>
        (await collectSides(page)).filter(({ control }) => control.includes('Animaciones'));
      const off = await borders();
      await motionButton(page).click();
      await expect(motionButton(page)).toHaveAttribute('aria-pressed', 'false');
      const on = await borders();
      expect(off).not.toEqual([]);
      expect(on).not.toEqual([]);
      expect(weak([...off, ...on])).toEqual([]);
    });

    test(`«Cancelar» se ve sobre el velo`, async ({ page }) => {
      await useTheme(page, theme);
      await openSeeded(page, '/', {});
      await openPack(page, packLink(page, FIRST));
      await page.keyboard.press('Tab');
      await expect(cancelButton(page)).toBeFocused();
      const { color, background, border, outline } = await cancelButton(page).evaluate(
        (element) => {
          const style = getComputedStyle(element);
          return {
            color: style.color,
            background: style.backgroundColor,
            border: style.borderTopColor,
            outline: style.outlineColor,
          };
        },
      );
      const veil = await overPage(page);
      expect(ratio(color, background)).toBeGreaterThanOrEqual(MIN_TEXT_RATIO);
      expect(Math.max(ratio(background, veil), ratio(border, veil))).toBeGreaterThanOrEqual(
        MIN_RATIO,
      );
      expect(ratio(outline, veil)).toBeGreaterThanOrEqual(MIN_RATIO);
    });
  });
}
