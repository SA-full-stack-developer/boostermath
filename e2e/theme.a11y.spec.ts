import { Page, expect } from '@playwright/test';
import { EXPANSIONS, LIBRARY_KEY, SEED, expansionKey, openSeeded, test } from './support/backup';
import { audit, button, dialog, heading } from './support/own-list';

const THEME_KEY = 'boostermath.v2.theme';
const LANGUAGE_KEY = 'boostermath.v2.language';

const COLORS = {
  light: {
    background: '#ffffff',
    surface: '#f4f5fa',
    text: '#1a1a2e',
    muted: '#5a5a6e',
    border: '#dcdce6',
    control: '#85859a',
    link: '#1d4ed8',
    focus: '#1d4ed8',
    ok: '#14713c',
    'ok-soft': '#bfe6cd',
    wa: '#8a5200',
    'wa-soft': '#fbdc9c',
    ko: '#b42323',
    'ko-soft': '#f5bcbc',
  },
  dark: {
    background: '#141413',
    surface: '#1e1e1c',
    text: '#f0f0ea',
    muted: '#9a9a92',
    border: '#33332f',
    control: '#6e6e68',
    link: '#8ab4f8',
    focus: '#8ab4f8',
    ok: '#4cc982',
    'ok-soft': '#12301f',
    wa: '#f0b04a',
    'wa-soft': '#33260c',
    ko: '#ff7b7b',
    'ko-soft': '#3a1616',
  },
};
const THEMES = ['dark', 'light'] as const;

const VERDICTS = [
  { product: 'Caja barata', price: '50', text: 'Compra', color: 'ok' },
  { product: 'Caja media', price: '70', text: 'Aceptable', color: 'wa' },
  { product: 'Caja cara', price: '90', text: 'Caro', color: 'ko' },
] as const;

const OWN_BOX = {
  packs: 10,
  pvp: null,
  extras: [],
  origin: '',
  language: 'ES',
  date: '',
  image: '',
};
const DATA = {
  ...SEED,
  [LIBRARY_KEY]: {
    ...SEED[LIBRARY_KEY],
    expansions: [{ ...SEED[LIBRARY_KEY].expansions[0], name: 'Expansión propia' }],
  },
  [expansionKey('propia')]: {
    ...EXPANSIONS.propia,
    products: Object.fromEntries(
      VERDICTS.map(({ product }, index) => [
        `propia/own-${index}`,
        { own: { ...OWN_BOX, name: product } },
      ]),
    ),
  },
};

const rgb = (hex: string) =>
  `rgb(${[1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)).join(', ')})`;

const resolvedColors = (page: Page, names: string[]) =>
  page.evaluate((tokens) => {
    const probe = document.body.appendChild(document.createElement('span'));
    const colors = tokens.map((token) => {
      probe.style.color = `var(--color-${token})`;
      return [token, getComputedStyle(probe).color];
    });
    probe.remove();
    return Object.fromEntries(colors);
  }, names);

const showVerdicts = async (page: Page) => {
  for (const { product, price, text } of VERDICTS) {
    const item = page
      .getByRole('listitem')
      .filter({ has: page.getByRole('heading', { name: product, exact: true }) });
    await item.getByRole('textbox').first().fill(price);
    await expect(item.getByText(text, { exact: true })).toBeVisible();
  }
};

const screens = [
  {
    name: 'portada',
    path: '/',
    isDialog: false,
    show: (page: Page) => expect(heading(page)).toBeVisible(),
  },
  {
    name: 'expansion',
    path: '/juegos/mio/propia/',
    isDialog: false,
    show: showVerdicts,
  },
  {
    name: 'formulario',
    path: '/juegos/mio/propia/',
    isDialog: true,
    show: async (page: Page) => {
      await button(page, 'Añadir producto').click();
      await button(page, 'Guardar').click();
      await expect(dialog(page).getByText('Este campo es obligatorio.').first()).toBeVisible();
    },
  },
  {
    name: 'herramientas',
    path: '/',
    isDialog: true,
    show: async (page: Page) => {
      await button(page, 'Herramientas').click();
      await expect(dialog(page)).toContainText('Se guardan en este navegador.');
    },
  },
  {
    name: 'texto',
    path: '/cookies/',
    isDialog: false,
    show: (page: Page) => expect(heading(page)).toBeVisible(),
  },
];

test.use({ viewport: { width: 360, height: 740 }, reducedMotion: 'reduce' });

for (const theme of THEMES) {
  test.describe(`tema ${theme}`, () => {
    test.beforeEach(({ page }) =>
      page.addInitScript(
        ([key, value]) => localStorage.setItem(key, value),
        [THEME_KEY, JSON.stringify({ v: 1, data: theme })],
      ),
    );

    test('los 14 colores son los de la spec', async ({ page }) => {
      await openSeeded(page, '/', DATA);
      const expected = Object.entries(COLORS[theme]).map(([token, hex]) => [token, rgb(hex)]);
      expect(await resolvedColors(page, Object.keys(COLORS[theme]))).toEqual(
        Object.fromEntries(expected),
      );
    });

    test('cada veredicto se distingue por texto y color', async ({ page }) => {
      await openSeeded(page, '/juegos/mio/propia/', DATA);
      await showVerdicts(page);
      for (const { text, color } of VERDICTS) {
        const verdict = page.getByRole('main').getByText(text, { exact: true });
        await expect(verdict).toHaveCSS('color', rgb(COLORS[theme][color]));
        await expect(verdict).not.toHaveCSS('color', rgb(COLORS[theme].text));
      }
    });

    for (const { name, path, isDialog, show } of screens) {
      test(`la pantalla ${name} pasa la auditoría`, async ({ page }, testInfo) => {
        await openSeeded(page, path, DATA);
        await show(page);
        await expect(page.locator('html')).toHaveCSS('color-scheme', theme);
        await audit(page);
        await page.screenshot({
          path: testInfo.outputPath(`${name}-${theme}.png`),
          fullPage: !isDialog,
        });
      });
    }
  });
}

for (const { language, text } of [
  { language: 'es', text: 'el tema elegido' },
  { language: 'en', text: 'the chosen theme' },
]) {
  test(`la página de cookies dice en ${language} que se guarda el tema`, async ({ page }) => {
    await openSeeded(page, '/cookies/', { [LANGUAGE_KEY]: language });
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    await expect(page.getByRole('main')).toContainText(text);
  });
}
