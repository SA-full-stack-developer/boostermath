import { Page, expect } from '@playwright/test';
import { CATALOG_PAGE, ETB, open, test } from './support/backup';
import { flipCard, productCard } from './support/card';
import {
  NARROW_WIDTHS,
  boxOf,
  expectFits,
  expectNoTruncation,
  expectTapTarget,
  useWideFont,
} from './support/fit';
import { button, dialog } from './support/own-list';

const NAME = 'Caja de prueba';
const VERDICT = /Compra(?! hasta)|Aceptable|Caro/;
const VERDICTS = [
  ['Compra', '54'],
  ['Aceptable', '67,50'],
  ['Caro', '90'],
] as const;

const preview = (page: Page) =>
  dialog(page).getByRole('group', { name: 'Vista previa de la carta', exact: true });
const field = (page: Page, name: string) =>
  dialog(page).getByRole('textbox', { name, exact: true });
const openNew = async (page: Page) => {
  await open(page, CATALOG_PAGE);
  await button(page, 'Añadir producto').click();
  await expect(dialog(page)).toBeVisible();
};
const fill = async (page: Page, packs: string, pvp: string) => {
  await field(page, 'Nombre').fill(NAME);
  await field(page, 'Sobres').fill(packs);
  await field(page, 'PVP (opcional)').fill(pvp);
};

test('5a-5 shows what is written in the card preview at once', async ({ page }) => {
  await openNew(page);
  await expect(preview(page)).toContainText('Tu producto');
  await expect(preview(page)).toContainText('Sin sobres');
  await field(page, 'Nombre').fill(NAME);
  await field(page, 'Sobres').fill('9');
  await dialog(page).getByRole('combobox', { name: 'Idioma', exact: true }).selectOption('JP');
  await field(page, 'PVP (opcional)').fill('54');
  await expect(preview(page)).toContainText(NAME);
  await expect(preview(page)).toContainText('9 sobres');
  await expect(preview(page)).toContainText('JP');
  await expect(preview(page)).toContainText('PVP 54,00 €');
});

test('5a-6 counts invalid packs as none and invalid PVP as none, with no verdict', async ({
  page,
}) => {
  await openNew(page);
  await fill(page, 'abc', 'x');
  await expect(preview(page)).toContainText('Sin sobres');
  await expect(preview(page)).not.toContainText(VERDICT);
});

for (const [word, pvp] of VERDICTS) {
  test(`5a-6 gives ${word} in the preview and on the saved card`, async ({ page }) => {
    await openNew(page);
    await fill(page, '9', pvp);
    await expect(preview(page)).toContainText(new RegExp(`${word}(?! hasta)`));
    const perPack = (await preview(page).textContent())?.match(/[\d.,]+ €\/sobre/)?.[0] ?? '';
    expect(perPack).not.toBe('');
    await dialog(page).getByRole('button', { name: 'Guardar', exact: true }).click();
    await dialog(page).getByRole('button', { name: 'Cancelar' }).click();
    await expect(dialog(page)).toHaveCount(0);
    await expect(productCard(page, NAME)).toContainText(new RegExp(`${word}(?! hasta)`));
    await expect(productCard(page, NAME)).toContainText(perPack);
  });
}

test('5a-6 shows no verdict while there is no PVP', async ({ page }) => {
  await openNew(page);
  await field(page, 'Nombre').fill(NAME);
  await field(page, 'Sobres').fill('9');
  await expect(preview(page)).not.toContainText(VERDICT);
});

test('5a-7 starts with the data of the card and follows what is written', async ({ page }) => {
  await open(page, CATALOG_PAGE);
  const word = (await productCard(page, ETB).textContent())?.match(VERDICT)?.[0] ?? '';
  await flipCard(page, ETB);
  await button(page, `Editar producto ${ETB}`).click();
  await expect(dialog(page)).toBeVisible();
  await expect(preview(page)).toContainText(ETB);
  expect(word).not.toBe('');
  await expect(preview(page)).toContainText(new RegExp(`${word}(?! hasta)`));
  await field(page, 'Nombre').fill('Otro nombre');
  await expect(preview(page)).toContainText('Otro nombre');
});

test('5a-5 adds no repeated id, heading or control with the preview open', async ({ page }) => {
  await openNew(page);
  await expect(field(page, 'Nombre')).toBeFocused();
  await fill(page, '9', '54');
  const ids = await page.evaluate(() =>
    [...document.querySelectorAll('[id]')].map((element) => element.id),
  );
  expect(ids.length).toBe(new Set(ids).size);
  await expect(dialog(page).getByRole('heading')).toHaveCount(1);
  await expect(
    preview(page).locator(
      'button, a, input, select, textarea, summary, [tabindex], [role="status"]',
    ),
  ).toHaveCount(0);
});

test.describe('the card preview on a phone with the keyboard closed', () => {
  test.use({ viewport: { width: 360, height: 740 } });

  test('5a-5 leaves the Nombre and Sobres fields in view above the bar', async ({ page }) => {
    await openNew(page);
    await fill(page, '9', '67,50');
    await expect(preview(page)).toContainText('Aceptable');
    await dialog(page).evaluate((element) => element.scrollTo(0, 0));
    const bar = await boxOf(button(page, 'Guardar'));
    for (const name of ['Nombre', 'Sobres']) {
      const box = await boxOf(field(page, name));
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.y + box.height, name).toBeLessThanOrEqual(bar.y);
    }
  });
});

for (const width of NARROW_WIDTHS) {
  test.describe(`the card preview at ${width} px`, () => {
    test.use({ viewport: { width, height: 800 } });

    test('5a-3 fits a 40 character name and the Aceptable stamp with a wide font', async ({
      page,
    }) => {
      await openNew(page);
      await useWideFont(page);
      await field(page, 'Nombre').fill('N'.repeat(10) + ' ' + 'a'.repeat(28) + 'z');
      await field(page, 'Sobres').fill('9');
      await field(page, 'PVP (opcional)').fill('67,50');
      await expect(preview(page)).toContainText('Aceptable');
      await expectFits(page, width, [preview(page)]);
      await expectNoTruncation(preview(page));
      await expectTapTarget(button(page, 'Guardar'));
      await expectTapTarget(button(page, 'Cancelar'));
    });
  });
}
