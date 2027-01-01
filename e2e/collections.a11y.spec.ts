import { Page, expect } from '@playwright/test';
import { open, test } from './support/backup';
import { OWN_COLLECTION, openCollections, save } from './support/collections';
import { audit, button, dialog, field } from './support/own-list';
import { THEMES, useTheme } from './support/visual';

const DESKTOP = { width: 1280, height: 900 };
const MOBILE = { width: 360, height: 800 };
const LOGO_LINK = 'Enlace de la imagen (http o https)';

const auditBoth = async (page: Page) => {
  for (const size of [MOBILE, DESKTOP]) {
    await page.setViewportSize(size);
    await audit(page, size.width);
  }
};

for (const theme of THEMES) {
  test.describe(theme, () => {
    test.beforeEach(({ page }) => useTheme(page, theme));

    test('[coleccion-expansiones] AC14 the grouped game pages pass axe', async ({ page }) => {
      await openCollections(page, '/?juego=pokemon');
      await expect(page.getByRole('img', { name: 'Megaevolución', exact: true })).toBeVisible();
      await auditBoth(page);
      await open(page, '/?juego=mio');
      await expect(page.getByRole('heading', { name: OWN_COLLECTION })).toBeVisible();
      await auditBoth(page);
    });

    test('[coleccion-expansiones] AC14 the collections window passes axe', async ({ page }) => {
      await openCollections(page, '/?juego=mio');
      await button(page, 'Colecciones').click();
      await expect(button(page, `Editar ${OWN_COLLECTION}`)).toBeVisible();
      await auditBoth(page);

      await button(page, `Borrar ${OWN_COLLECTION}`).click();
      await expect(dialog(page)).toContainText('Sus expansiones no se borran');
      await auditBoth(page);
      await button(page, 'Cancelar').click();

      await button(page, 'Nueva colección').click();
      await field(page, 'Nombre').fill(OWN_COLLECTION);
      await dialog(page).getByRole('textbox', { name: LOGO_LINK }).fill('ftp://logo');
      await save(page);
      await expect(dialog(page)).toContainText('Ya hay una colección con ese nombre.');
      await auditBoth(page);
    });

    test('[coleccion-expansiones] AC14 the expansion form and selectors pass axe', async ({
      page,
    }) => {
      await openCollections(page, '/juegos/mio/propia/');
      await button(page, 'Editar expansión').click();
      await dialog(page)
        .getByRole('combobox', { name: 'Colección', exact: true })
        .selectOption('new:collection');
      await expect(field(page, 'Nombre')).toHaveCount(2);
      await save(page);
      await expect(dialog(page).getByText('Este campo es obligatorio.')).toBeVisible();
      await expect(dialog(page)).toBeVisible();
      await auditBoth(page);

      await open(page, '/tools');
      await page.getByRole('button', { name: /^Expansión / }).click();
      await expect(page.getByRole('listbox').getByRole('group').first()).toBeVisible();
      await auditBoth(page);
    });
  });
}
