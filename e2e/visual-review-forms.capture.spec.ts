import { Locator, Page, expect } from '@playwright/test';
import { CATALOG_PAGE, ETB, open, test } from './support/backup';
import { cardDialog, openFindings } from './support/card';
import { Language, WINDOWS } from './support/form-windows';
import { openRates, openTools } from './support/nav';
import { button, dialog } from './support/own-list';
import { LANGUAGE_KEY, THEMES, Theme, useTheme } from './support/visual';

const FOLDER = '02-DOCS/wiki/sdd/verifications/visual-review-forms';
const ZOOM = 8;
const SCREENS = [
  { width: 320, height: 640 },
  { width: 360, height: 740 },
  { width: 1280, height: 800 },
];
const LABELS = {
  es: {
    name: 'Nombre',
    packs: 'Sobres',
    pvp: 'PVP (opcional)',
    add: 'Añadir hallazgo',
    shop: 'Tienda',
    price: 'Precio €',
  },
  en: {
    name: 'Name',
    packs: 'Packs',
    pvp: 'RRP (optional)',
    add: 'Add finding',
    shop: 'Shop',
    price: 'Price €',
  },
} as const;
const VERDICTS = [
  ['compra', '54'],
  ['aceptable', '67,50'],
  ['caro', '90'],
] as const;
const PLACES = [
  ['arriba', 0],
  ['abajo', 1],
] as const;

const scrollTo = (modal: Locator, share: number) =>
  modal.evaluate(
    (element, at) => element.scrollTo(0, (element.scrollHeight - element.clientHeight) * at),
    share,
  );

const prepare = async (page: Page, theme: Theme, language: Language) => {
  await useTheme(page, theme);
  await page.addInitScript(
    ([key, value]) => localStorage.setItem(key, JSON.stringify({ v: 1, data: value })),
    [LANGUAGE_KEY, language],
  );
};

const shoot = (page: Page, name: string, theme: Theme, width: number, language: Language) =>
  page.screenshot({ path: `${FOLDER}/${name}-${theme}-${width}-${language}.png` });

const field = (page: Page, name: string) =>
  dialog(page).getByRole('textbox', { name, exact: true });

const fillProduct = async (page: Page, language: Language, pvp: string) => {
  const labels = LABELS[language];
  await field(page, labels.name).fill('Caja de prueba');
  await field(page, labels.packs).fill('9');
  await field(page, labels.pvp).fill(pvp);
};

for (const theme of THEMES) {
  test.describe(`close button zoomed, ${theme}`, () => {
    test.use({ viewport: { width: 360, height: 740 }, deviceScaleFactor: ZOOM });

    test('captura la X ampliada', async ({ page }) => {
      await useTheme(page, theme);
      await open(page, '/');
      await button(page, 'Nuevo juego').click();
      await expect(dialog(page)).toBeVisible();
      await dialog(page)
        .getByRole('button', { name: 'Cerrar' })
        .screenshot({ path: `${FOLDER}/x-ampliada-${theme}.png` });
    });
  });

  for (const viewport of SCREENS) {
    const languages: Language[] = viewport.width === 360 ? ['es', 'en'] : ['es'];

    for (const language of languages) {
      test.describe(`${viewport.width} px, ${theme}, ${language}`, () => {
        test.use({ viewport });

        for (const [kind, { open: show }] of Object.entries(WINDOWS)) {
          for (const [place, share] of PLACES) {
            test(`captura la ventana ${kind} ${place}`, async ({ page }) => {
              await prepare(page, theme, language);
              await show(page, language);
              await expect(dialog(page)).toBeVisible();
              await scrollTo(dialog(page), share);
              await shoot(page, `${kind}-${place}`, theme, viewport.width, language);
            });
          }
        }

        for (const [verdict, pvp] of VERDICTS) {
          test(`captura el producto con ${verdict}`, async ({ page }) => {
            await prepare(page, theme, language);
            await WINDOWS.product.open(page, language);
            await fillProduct(page, language, pvp);
            await scrollTo(dialog(page), 0);
            await shoot(page, `producto-${verdict}`, theme, viewport.width, language);
          });
        }

        test('captura el formulario de hallazgo', async ({ page }) => {
          await prepare(page, theme, language);
          await open(page, CATALOG_PAGE);
          await openFindings(page, ETB);
          await cardDialog(page, ETB).getByRole('button', { name: LABELS[language].add }).click();
          await expect(field(page, LABELS[language].shop)).toBeVisible();
          await shoot(page, 'hallazgo', theme, viewport.width, language);
        });

        test('captura las herramientas sin resultado, con resultado y con tipos', async ({
          page,
        }) => {
          await prepare(page, theme, language);
          await open(page, CATALOG_PAGE);
          await openTools(page);
          await expect(dialog(page)).toBeVisible();
          await shoot(page, 'herramientas-vacia', theme, viewport.width, language);
          await field(page, LABELS[language].packs).fill('9');
          await field(page, LABELS[language].price).fill('67,50');
          await expect(dialog(page).getByRole('status').filter({ hasText: '7,50' })).toBeVisible();
          await shoot(page, 'herramientas-resultado', theme, viewport.width, language);
          await openRates(page);
          await scrollTo(dialog(page), 1);
          await shoot(page, 'herramientas-tipos', theme, viewport.width, language);
        });

        test('captura /calculadora/', async ({ page }) => {
          await prepare(page, theme, language);
          await open(page, '/calculadora/');
          for (const [name, text] of [
            [LABELS[language].packs, '9'],
            [LABELS[language].price, '67,50'],
          ])
            await page.getByRole('textbox', { name, exact: true }).fill(text);
          await shoot(page, 'calculadora-resultado', theme, viewport.width, language);
          await openRates(page);
          await page.locator('summary').first().scrollIntoViewIfNeeded();
          await shoot(page, 'calculadora-tipos', theme, viewport.width, language);
        });
      });
    }
  }
}
