import { CATALOG_PAGE, ETB, FINDING, expansionKey, openSeeded, test } from './support/backup';
import { findingsButton, flipCard, openFindings } from './support/card';
import { audit } from './support/own-list';
import { LANGUAGE_KEY, THEMES, useTheme } from './support/visual';

const LANGUAGES = ['es', 'en'] as const;
const SIZES = [
  { width: 360, height: 740 },
  { width: 1280, height: 800 },
];
const FINDINGS = [
  { ...FINDING, shop: 'Tienda A', price: 20 },
  { ...FINDING, shop: 'Tienda con un nombre larguísimo de verdad', price: 70, url: '' },
  { ...FINDING, shop: 'Tienda C', price: 120, isAvailable: false },
];

for (const theme of THEMES) {
  for (const language of LANGUAGES) {
    for (const { width, height } of SIZES) {
      test.describe(`${theme} ${language} ${width} px`, () => {
        test.use({ viewport: { width, height }, reducedMotion: 'reduce' });

        test.beforeEach(async ({ page }) => {
          await useTheme(page, theme);
          await openSeeded(page, CATALOG_PAGE, {
            [expansionKey('30-aniversario')]: {
              seedRevision: 1,
              seedKeys: [],
              findings: FINDINGS,
              products: {},
              rates: {},
            },
            [LANGUAGE_KEY]: language,
          });
        });

        test('AC19 the front passes the audit', async ({ page }) => {
          await audit(page, width);
        });

        test('AC19 the back passes the audit', async ({ page }) => {
          await flipCard(page, ETB);
          await findingsButton(page, ETB, 3).waitFor();
          await audit(page, width);
        });

        test('AC19 the findings dialog passes the audit', async ({ page }) => {
          await openFindings(page, ETB, 3);
          await audit(page, width);
        });
      });
    }
  }
}
