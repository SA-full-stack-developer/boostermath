import { Page, expect } from '@playwright/test';
import { EXPANSIONS, LIBRARY_KEY, SEED, expansionKey, openSeeded } from './backup';
import { button, dialog, heading } from './own-list';
import { openRates, openTools } from './nav';

export const THEME_KEY = 'boostermath.v2.theme';
export const LANGUAGE_KEY = 'boostermath.v2.language';
export const THEMES = ['dark', 'light'] as const;
export type Theme = (typeof THEMES)[number];

export const VERDICTS = [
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

export const DATA = {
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

export const rgb = (hex: string) =>
  `rgb(${[1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)).join(', ')})`;

export const resolvedColors = (page: Page, names: string[]) =>
  page.evaluate((tokens) => {
    const probe = document.body.appendChild(document.createElement('span'));
    const colors = tokens.map((token) => {
      probe.style.color = `var(--color-${token})`;
      return [token, getComputedStyle(probe).color];
    });
    probe.remove();
    return Object.fromEntries(colors);
  }, names);

export const useTheme = (page: Page, theme: Theme) =>
  page.addInitScript(
    ([key, value]) => localStorage.setItem(key, value),
    [THEME_KEY, JSON.stringify({ v: 1, data: theme })],
  );

export const showVerdicts = async (page: Page) => {
  for (const { product, price, text } of VERDICTS) {
    const item = page
      .getByRole('listitem')
      .filter({ has: page.getByRole('heading', { name: product, exact: true }) });
    await item.getByRole('textbox').first().fill(price);
    await expect(item.getByText(text, { exact: true })).toBeVisible();
  }
};

export const SCREENS = [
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
    isDialog: false,
    show: async (page: Page) => {
      await openTools(page);
      await openRates(page);
      await expect(page.getByRole('main')).toContainText('Se guardan en este navegador.');
    },
  },
  {
    name: 'texto',
    path: '/cookies/',
    isDialog: false,
    show: (page: Page) => expect(heading(page)).toBeVisible(),
  },
];

export const openScreen = async (
  page: Page,
  screen: (typeof SCREENS)[number],
  theme: Theme,
  data: Record<string, unknown> = DATA,
) => {
  await useTheme(page, theme);
  await openSeeded(page, screen.path, data);
  await screen.show(page);
  await expect(page.locator('html')).toHaveCSS('color-scheme', theme);
};
