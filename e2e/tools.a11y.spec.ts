import { Page, expect, test } from '@playwright/test';
import { audit, dialog } from './support/own-list';
import { mainNav, panel } from './support/nav';

const PIXEL = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
const POKEMON_30 = '/juegos/pokemon/30-aniversario/';

const open = async (page: Page, width: number) => {
  await page.route(
    (url) => url.hostname !== 'localhost',
    (route) => route.fulfill({ contentType: 'image/gif', body: PIXEL }),
  );
  await page.setViewportSize({ width, height: 740 });
  await page.goto(POKEMON_30);
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  await page.waitForLoadState('networkidle');
};

for (const width of [360, 1280]) {
  test(`AC15 the tool is used with the keyboard and passes the audit at ${width} px`, async ({
    page,
  }) => {
    await open(page, width);
    const more = mainNav(page).getByRole('button', { name: 'Más' });
    await more.focus();
    await page.keyboard.press('Enter');
    await panel(page, 'Más').getByRole('button', { name: 'Herramientas' }).focus();
    await page.keyboard.press('Enter');
    await expect(dialog(page)).toBeVisible();
    await audit(page, width);
    for (const [role, name, text] of [
      ['combobox', 'Expansión', ''],
      ['textbox', 'Sobres', '1,5'],
      ['textbox', 'Precio €', 'x'],
      ['textbox', 'Importe', '68'],
      ['combobox', 'Moneda', ''],
      ['textbox', 'CNY', ''],
    ] as const) {
      if (name === 'CNY') {
        await page.keyboard.press('Tab');
        await page.keyboard.press('Enter');
      }
      const target = dialog(page).getByRole(role, { name, exact: true });
      for (let step = 0; step < 5; step++) {
        if (await target.evaluate((element) => element === document.activeElement)) break;
        await page.keyboard.press('Tab');
      }
      await expect(target).toBeFocused();
      await page.keyboard.type(text);
    }
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type('x');
    await page.keyboard.press('Tab');
    await expect(dialog(page)).toContainText('Escribe un tipo mayor que 0');
    await audit(page, width);
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toHaveCount(0);
    await expect(more).toBeFocused();
  });
}
