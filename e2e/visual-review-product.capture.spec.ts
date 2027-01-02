import { Page, expect } from '@playwright/test';
import {
  CATALOG_PAGE,
  ETB,
  FINDING,
  OWN_PAGE,
  expansionKey,
  openSeeded,
  test,
} from './support/backup';
import { cardDialog, flipCard } from './support/card';
import { DATA, THEMES, Theme, VERDICTS, showVerdicts, useTheme } from './support/visual';

const FOLDER = '02-DOCS/wiki/sdd/verifications/visual-review-product';
const VIEWPORTS = [
  { name: '360', size: { width: 360, height: 740 } },
  { name: '1280', size: { width: 1280, height: 800 } },
];
const FINDINGS = [
  { ...FINDING, shop: 'Tienda A', price: 20 },
  { ...FINDING, shop: 'Tienda con un nombre larguísimo de verdad', price: 70, url: '' },
  { ...FINDING, shop: 'Tienda C', price: 120, isAvailable: false },
];
const CAPTURE_DATA = {
  ...DATA,
  [expansionKey('30-aniversario')]: {
    seedRevision: 1,
    seedKeys: [],
    findings: FINDINGS,
    products: { [FINDING.productId]: { isFavorite: true } },
    rates: {},
  },
};

const open = async (page: Page, path: string, theme: Theme) => {
  await useTheme(page, theme);
  await openSeeded(page, path, CAPTURE_DATA);
  await expect(page.locator('html')).toHaveCSS('color-scheme', theme);
};

const card = (page: Page, name: string) =>
  page
    .getByRole('listitem')
    .filter({ has: page.getByRole('heading', { level: 2, name, exact: true }) });

for (const { name: width, size } of VIEWPORTS) {
  test.describe(`${width} px`, () => {
    test.use({ viewport: size, reducedMotion: 'reduce' });

    for (const theme of THEMES) {
      const file = (name: string) => `${FOLDER}/${name}-${theme}-${width}.png`;

      test(`captura sin precio y tres veredictos ${theme}`, async ({ page }) => {
        await open(page, OWN_PAGE, theme);
        await page.screenshot({ path: file('sin-precio'), fullPage: true });
        await showVerdicts(page);
        await page.screenshot({ path: file('veredictos'), fullPage: true });
        for (const { product, color } of VERDICTS) {
          await card(page, product).screenshot({ path: file(`anverso-${color}`) });
        }
      });

      test(`captura reverso y modales ${theme}`, async ({ page }) => {
        await open(page, CATALOG_PAGE, theme);
        await flipCard(page, ETB);
        await card(page, ETB).screenshot({ path: file('reverso') });
        await page.getByRole('button', { name: `Hallazgos · 3 de ${ETB}`, exact: true }).click();
        await expect(cardDialog(page, ETB)).toBeVisible();
        await page.screenshot({ path: file('modal-lista') });
        await cardDialog(page, ETB)
          .getByRole('button', { name: 'Editar Tienda A', exact: true })
          .click();
        await expect(cardDialog(page, ETB).getByRole('button', { name: 'Guardar' })).toBeVisible();
        await page.screenshot({ path: file('modal-edicion') });
      });

      test(`captura una expansión y una marca ${theme}`, async ({ page }) => {
        await open(page, CATALOG_PAGE, theme);
        await page.screenshot({ path: file('expansion'), fullPage: true });
        await open(page, '/favorites', theme);
        await expect(card(page, ETB)).toBeVisible();
        await page.screenshot({ path: file('marca'), fullPage: true });
      });
    }
  });
}
