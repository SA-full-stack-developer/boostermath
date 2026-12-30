import { Locator, Page, expect } from '@playwright/test';
import { CATALOG_PAGE, EXPANSIONS, SEED, expansionKey, openSeeded, test } from './support/backup';
import { closeFilters, filtersDialog, openFilters } from './support/filters';
import { button, dialog } from './support/own-list';
import {
  DATA,
  LANGUAGE_KEY,
  SCREENS,
  THEMES,
  VERDICTS,
  openScreen,
  resolvedColors,
  useTheme,
} from './support/visual';

const FONT_FILE = '/fonts/barlow-condensed-800.woff2';
const ICON_PATH: Record<string, string> = {
  Compra: 'M20 6 9 17l-5-5',
  Aceptable: 'M5 15a6.5 6.5 0 0 1 7 0',
  Caro: 'M18 6 6 18',
};
const MIN_TARGET = 44;
const COMPACT_TARGET = 24;
const COMPACT_CONTROLS = '[data-testid="compact-control"], [data-testid="close-button"]';

const EXTRA_SCREENS = [
  {
    name: 'catalogo con filtros',
    path: CATALOG_PAGE,
    isDialog: false,
    show: async (page: Page) => {
      await openFilters(page);
    },
  },
  {
    name: 'calendario',
    path: '/calendar',
    isDialog: false,
    show: (page: Page) => expect(page.getByRole('table')).toBeVisible(),
  },
];

const MARKS = {
  es: ['Favorito', 'Wishlist', 'Obtenido'],
  en: ['Favorite', 'Wishlist', 'Obtained'],
};
const CONTROLS = {
  es: { filters: 'Filtros', option: 'Favoritos', theme: 'Tema oscuro', add: 'Añadir producto' },
  en: { filters: 'Filters', option: 'Favorites', theme: 'Dark theme', add: 'Add product' },
};
const ETB = 'ETB 9 sobres';
const UNMARKED = {
  ...SEED,
  [expansionKey('30-aniversario')]: { ...EXPANSIONS['30-aniversario'], products: {} },
};

const mark = (page: Page, name: string) =>
  page.getByRole('button', { name: `${name} ${ETB}`, exact: true });

const svgFill = (control: Locator) =>
  control.locator('svg').evaluate((icon) => getComputedStyle(icon).fill);

const pressedContent = (control: Locator) =>
  control.evaluate((element) => getComputedStyle(element, '::before').content);

for (const theme of THEMES) {
  test.describe(`tema ${theme}`, () => {
    test.beforeEach(({ page }) => useTheme(page, theme));

    test('AC1 enlace y botón principal usan los colores de marca, sin azul', async ({ page }) => {
      await openSeeded(page, '/cookies/', DATA);
      const colors = await resolvedColors(page, ['brand-text', 'brand', 'on-brand']);
      const link = page.getByRole('main').getByRole('link').first();
      await expect(link).toHaveCSS('color', colors['brand-text']);
      await openSeeded(page, '/juegos/mio/propia/', DATA);
      await button(page, 'Añadir producto').click();
      const primary = dialog(page).getByRole('button', { name: 'Guardar', exact: true });
      await expect(primary).toHaveCSS('background-color', colors['brand']);
      await expect(primary).toHaveCSS('color', colors['on-brand']);
    });
  });
}

test('AC3 cada veredicto es un sello con su palabra y un dibujo propio', async ({ page }) => {
  await openScreen(page, SCREENS[1], 'dark');
  const shapes = new Set<string>();
  for (const { text } of VERDICTS) {
    const stamp = page.getByRole('main').getByText(text, { exact: true });
    await expect(stamp).toHaveText(text);
    await expect(stamp.locator('svg')).toHaveCount(1);
    await expect(stamp.locator('svg')).toHaveAttribute('aria-hidden', 'true');
    const drawing = await stamp.locator('svg').innerHTML();
    expect(drawing).toContain(`d="${ICON_PATH[text]}`);
    shapes.add(drawing);
    const shape = await stamp.evaluate((element) => getComputedStyle(element).clipPath);
    expect(shape).not.toBe('none');
    expect(shape).toContain('polygon');
  }
  expect(shapes.size).toBe(VERDICTS.length);
});

test('AC6 cada marca lleva texto e icono y la puesta se distingue sin color', async ({ page }) => {
  await openSeeded(page, CATALOG_PAGE, UNMARKED);
  for (const name of MARKS.es) {
    const control = mark(page, name);
    await expect(control).toContainText(name);
    await expect(control.locator('svg')).toHaveCount(1);
    await expect(control).toHaveAttribute('aria-pressed', 'false');
    const before = await svgFill(control);
    await control.click();
    await expect(control).toHaveAttribute('aria-pressed', 'true');
    await expect(control).toContainText(name);
    expect(await svgFill(control)).not.toBe(before);
    expect(await pressedContent(control)).not.toContain('✓');
  }
});

test('AC6 filtro y tema ponen un icono solo con aria-pressed', async ({ page }) => {
  await openSeeded(page, CATALOG_PAGE, SEED);
  await openFilters(page);
  const option = filtersDialog(page).getByRole('button', { name: 'Favoritos', exact: true });
  const theme = button(page, 'Tema oscuro');
  await expect(option).toHaveAttribute('aria-pressed', 'false');
  await expect(option.locator('svg')).toHaveCount(0);
  await option.click();
  await expect(option).toHaveAttribute('aria-pressed', 'true');
  await expect(option.locator('svg')).toHaveCount(1);
  await expect(option).toHaveAccessibleName('Favoritos');
  expect(await pressedContent(option)).not.toContain('✓');
  await closeFilters(page);
  await expect(theme).toHaveAttribute('aria-pressed', 'true');
  await expect(theme.locator('svg:visible')).toHaveCount(1);
  await theme.click();
  await expect(theme).toHaveAttribute('aria-pressed', 'false');
  await expect(theme.locator('svg:visible')).toHaveCount(1);
  await expect(theme).toHaveAccessibleName('Tema oscuro');
});

test('AC6 un día del calendario pone un icono solo al elegirlo', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-11-06T12:00:00'));
  await openSeeded(page, '/calendar', SEED);
  const day = page.getByRole('table').getByRole('button').nth(10);
  const name = (await day.getAttribute('aria-label')) ?? '';
  expect(name).not.toBe('');
  await expect(day).toHaveAttribute('aria-pressed', 'false');
  await expect(day.locator('svg')).toHaveCount(0);
  const row = day.locator('xpath=ancestor::tr');
  const before = [await day.boundingBox(), await row.boundingBox()];
  await day.click();
  await expect(day).toHaveAttribute('aria-pressed', 'true');
  await expect(day.locator('svg')).toHaveCount(1);
  await expect(day).toHaveAccessibleName(name);
  const after = [await day.boundingBox(), await row.boundingBox()];
  expect(after).toEqual(before);
});

for (const language of ['es', 'en'] as const) {
  test(`AC7 los controles con icono tienen nombre en ${language} y el dibujo no se anuncia`, async ({
    page,
  }) => {
    const data = { ...DATA, [LANGUAGE_KEY]: language };
    const names = CONTROLS[language];
    await openSeeded(page, CATALOG_PAGE, data);
    for (const name of MARKS[language]) {
      const control = mark(page, name);
      await expect(control).toBeVisible();
      await expect(control).toHaveAccessibleName(`${name} ${ETB}`);
      await expect(control.locator('svg')).toHaveCount(1);
    }
    for (const name of [names.filters, names.theme]) {
      await expect(button(page, name)).toHaveAccessibleName(name);
      await expect(button(page, name).locator('svg')).toHaveCount(1);
    }
    await openFilters(page);
    await expect(
      filtersDialog(page).getByRole('button', { name: names.option, exact: true }),
    ).toBeVisible();
    await expect(page.locator('svg:not([aria-hidden="true"])')).toHaveCount(0);
    await openSeeded(page, '/juegos/mio/propia/', data);
    await expect(button(page, names.add)).toBeVisible();
    await expect(button(page, names.add).locator('svg')).toHaveCount(1);
    await expect(page.locator('svg:not([aria-hidden="true"])')).toHaveCount(0);
  });
}

test('AC8 ninguna letra, icono ni imagen se pide a otro dominio', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  for (const screen of [...SCREENS, ...EXTRA_SCREENS]) {
    await openScreen(page, screen, 'dark');
  }
  const remote = requests.filter(
    (url) => url.startsWith('http') && new URL(url).hostname !== 'localhost',
  );
  expect(remote).toEqual([]);
});

test('la letra de los títulos se sirve con 200 y la precarga apunta a ese fichero', async ({
  page,
}) => {
  const fonts: { url: string; status: number }[] = [];
  page.on('response', (response) => {
    if (response.url().endsWith('.woff2'))
      fonts.push({ url: new URL(response.url()).pathname, status: response.status() });
  });
  await openSeeded(page, '/', DATA);
  await expect.poll(() => fonts.length).toBeGreaterThan(0);
  expect(fonts).toEqual([{ url: FONT_FILE, status: 200 }]);
  const preload = await page.locator('link[rel="preload"][as="font"]').getAttribute('href');
  const target = new URL(preload ?? '', page.url()).pathname;
  expect(target).toBe(FONT_FILE);
  expect((await page.request.get(target)).status()).toBe(200);
  const loaded = await page.evaluate(() =>
    [...document.fonts].some((font) => font.family.includes('Barlow') && font.status === 'loaded'),
  );
  expect(loaded).toBe(true);
});

test.describe('360 px', () => {
  test.use({ viewport: { width: 360, height: 740 } });

  for (const screen of [...SCREENS, ...EXTRA_SCREENS]) {
    test(`AC9 la pantalla ${screen.name} no se desplaza en horizontal`, async ({ page }) => {
      await openScreen(page, screen, 'dark');
      const widths = await page.evaluate(() =>
        [document.documentElement, document.querySelector('dialog')]
          .filter((element) => element !== null)
          .map((element) => [element.scrollWidth, element.clientWidth]),
      );
      for (const [scroll, client] of widths) expect(scroll).toBeLessThanOrEqual(client);
    });

    test(`AC10 los controles de ${screen.name} tienen un alto suficiente para tocarlos`, async ({
      page,
    }) => {
      await openScreen(page, screen, 'dark');
      const small = await page.evaluate(
        ({ minimum, compactMinimum, compact }) => {
          const isUntyped = (element: Element) =>
            !['checkbox', 'radio', 'hidden', 'file'].includes(element.getAttribute('type') ?? '');
          const isTarget = (element: Element) => {
            if (element instanceof HTMLInputElement) return isUntyped(element);
            if (element instanceof HTMLLabelElement)
              return element.querySelector('input[type="checkbox"], input[type="radio"]') !== null;
            if (element instanceof HTMLAnchorElement)
              return getComputedStyle(element).borderTopWidth !== '0px';
            return true;
          };
          return [...document.querySelectorAll('button, select, input, label, a')]
            .filter((element) => isTarget(element) && element.checkVisibility())
            .map((element) => ({
              control: `${element.tagName.toLowerCase()} ${(element.getAttribute('aria-label') ?? element.textContent ?? '').trim().slice(0, 40)}`,
              height: Math.round(element.getBoundingClientRect().height * 10) / 10,
              least: element.matches(compact) ? compactMinimum : minimum,
            }))
            .filter(({ height, least }) => height < least - 0.01);
        },
        { minimum: MIN_TARGET, compactMinimum: COMPACT_TARGET, compact: COMPACT_CONTROLS },
      );
      expect(small).toEqual([]);
    });
  }
});

test.describe('con la letra propia bloqueada', () => {
  test.use({ viewport: { width: 360, height: 740 } });

  test('los títulos usan una reserva estrecha y no hay desbordamiento', async ({ page }) => {
    await page.route('**/*.woff2', (route) => route.abort());
    await openSeeded(page, '/', DATA);
    const title = page.getByRole('heading', { level: 1 });
    await expect(title).toBeVisible();
    await expect(title).not.toHaveText('');
    const family = await title.evaluate((element) => getComputedStyle(element).fontFamily);
    expect(family).toContain('Arial Narrow');
    expect(family).toContain('sans-serif');
    expect(await page.evaluate(() => document.fonts.check('800 1em "Barlow Condensed"'))).toBe(
      false,
    );
    const [scroll, client] = await page.evaluate(() => [
      document.documentElement.scrollWidth,
      document.documentElement.clientWidth,
    ]);
    expect(scroll).toBeLessThanOrEqual(client);
  });
});
