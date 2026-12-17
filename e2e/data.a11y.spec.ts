import { Locator, Page, expect } from '@playwright/test';
import {
  CATALOG_PAGE,
  FINDING,
  SEED,
  backupOf,
  expansionKey,
  jsonFile,
  openSeeded,
  test,
} from './support/backup';
import { audit, button, dialog } from './support/own-list';
import { chooseLanguage } from './support/nav';

const DAMAGED = { ...SEED, [expansionKey('30-aniversario')]: { seedRevision: 'x' } };

const press = async (page: Page, target: Locator) => {
  await target.focus();
  await page.keyboard.press('Enter');
};
const chooseByKeyboard = async (page: Page, opener: Locator, content: string) => {
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), press(page, opener)]);
  await chooser.setFiles(jsonFile(content));
  await expect(dialog(page)).toBeVisible();
};
const status = (page: Page) => page.getByRole('main').getByRole('status');

for (const width of [360, 1280]) {
  test.describe(`at ${width} px`, () => {
    test.use({ viewport: { width, height: 740 } });

    test('AC12 the data page passes the audit, also with old data', async ({ page }) => {
      await page.addInitScript(() => localStorage.setItem('boostermath.v1.cal', '{}'));
      await openSeeded(page);
      await expect(button(page, 'Descargar datos antiguos')).toBeVisible();
      await audit(page, width);
    });

    test('AC12 imports with the keyboard, announces it and gives the focus back', async ({
      page,
    }) => {
      await openSeeded(page);
      const opener = button(page, 'Importar archivo');
      const content = backupOf({ ...FINDING, price: 60 });
      await chooseByKeyboard(page, opener, content);
      await audit(page, width);
      await page.keyboard.press('Escape');
      await expect(dialog(page)).toHaveCount(0);
      await expect(opener).toBeFocused();
      await chooseByKeyboard(page, opener, content);
      await press(page, button(page, 'Importar'));
      await expect(dialog(page)).toHaveCount(0);
      await expect(opener).toBeFocused();
      await expect(status(page)).toContainText('Datos importados.');
      await audit(page, width);
    });

    test('AC12 announces why a file is rejected', async ({ page }) => {
      await openSeeded(page);
      const [chooser] = await Promise.all([
        page.waitForEvent('filechooser'),
        press(page, button(page, 'Importar archivo')),
      ]);
      await chooser.setFiles(jsonFile('nada'));
      await expect(status(page)).toContainText('El archivo no es un JSON.');
      await audit(page, width);
    });

    test('AC12 resets all with the keyboard and gives the focus back', async ({ page }) => {
      await openSeeded(page, '/data', DAMAGED);
      const opener = button(page, 'Restablecer todas las expansiones');
      await press(page, opener);
      await expect(dialog(page)).toContainText('Mi aniversario');
      await audit(page, width);
      await page.keyboard.press('Escape');
      await expect(opener).toBeFocused();
      await press(page, opener);
      await press(page, button(page, 'Restablecer'));
      await expect(dialog(page)).toHaveCount(0);
      await expect(opener).toBeFocused();
      await expect(status(page)).toContainText('Expansiones restablecidas.');
      await audit(page, width);
    });

    test('AC12 exports and resets an expansion with the keyboard', async ({ page }) => {
      await openSeeded(page, CATALOG_PAGE);
      await audit(page, width);
      await Promise.all([
        page.waitForEvent('download'),
        press(page, button(page, 'Exportar expansión')),
      ]);
      await expect(page.getByRole('main')).toContainText('Archivo descargado.');
      const opener = button(page, 'Restablecer expansión');
      await press(page, opener);
      await expect(dialog(page)).toBeVisible();
      await audit(page, width);
      await page.keyboard.press('Escape');
      await expect(opener).toBeFocused();
      await press(page, opener);
      await press(page, button(page, 'Restablecer'));
      await expect(dialog(page)).toHaveCount(0);
      await expect(opener).toBeFocused();
      await expect(page.getByRole('main')).toContainText('Expansión restablecida.');
      await audit(page, width);
    });

    test('AC12 translates the page and its dialogs', async ({ page }) => {
      await openSeeded(page);
      await chooseLanguage(page, 'en');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Data');
      await chooseByKeyboard(page, button(page, 'Import file'), backupOf(FINDING));
      await expect(dialog(page)).toContainText('Findings that are added: ');
      await audit(page, width);
      await page.keyboard.press('Escape');
      await button(page, 'Reset all expansions').click();
      await expect(button(page, 'Export first')).toBeVisible();
      await audit(page, width);
    });
  });
}
