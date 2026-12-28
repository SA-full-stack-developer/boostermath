import { Page, expect, test } from '@playwright/test';
import { audit, dialog } from './support/own-list';
import { mainNav, openRates, openTools, morePanel } from './support/nav';
import { LANGUAGE_KEY, THEMES, useTheme } from './support/visual';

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
    await morePanel(page).getByRole('button', { name: 'Herramientas' }).focus();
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

const SURFACES = [
  { name: 'the panel with the rates open', path: '/', open: openTools },
  { name: '/calculadora/ with the rates open', path: '/calculadora/', open: async () => undefined },
] as const;

for (const theme of THEMES) {
  for (const language of ['es', 'en']) {
    for (const { name, path, open: show } of SURFACES) {
      test(`5a-14 ${name} passes the audit in ${theme}, ${language}`, async ({ page }) => {
        await page.route(
          (url) => url.hostname !== 'localhost',
          (route) => route.fulfill({ contentType: 'image/gif', body: PIXEL }),
        );
        await page.setViewportSize({ width: 360, height: 740 });
        await useTheme(page, theme);
        await page.addInitScript(
          ([key, value]) => localStorage.setItem(key, JSON.stringify({ v: 1, data: value })),
          [LANGUAGE_KEY, language],
        );
        await page.goto(path);
        await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
        await page.waitForLoadState('networkidle');
        await show(page);
        await openRates(page);
        await audit(page, 360);
      });
    }
  }
}
