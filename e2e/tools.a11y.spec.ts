import { Page, expect, test } from '@playwright/test';
import { audit } from './support/own-list';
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
    await morePanel(page).getByRole('link', { name: 'Herramientas' }).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/tools');
    const tools = page.getByRole('main');
    await expect(tools.getByRole('heading', { level: 1, name: 'Herramientas' })).toBeVisible();
    await audit(page, width);
    await tools.getByRole('button', { name: /^Expansión / }).focus();
    for (const [role, name, text] of [
      ['textbox', 'Sobres', '1,5'],
      ['textbox', 'Precio €', 'x'],
      ['textbox', 'Importe', '68'],
      ['combobox', 'Moneda', ''],
      ['textbox', 'CNY', ''],
    ] as const) {
      const target = tools.getByRole(role, { name, exact: true });
      for (let step = 0; step < 5; step++) {
        await page.keyboard.press('Tab');
        if (await target.evaluate((element) => element === document.activeElement)) break;
      }
      await expect(target).toBeFocused();
      if (text) {
        await page.keyboard.press('ControlOrMeta+a');
        await page.keyboard.type(text);
      }
    }
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.type('0');
    await page.keyboard.press('Tab');
    await expect(tools).toContainText('Escribe un tipo mayor que 0');
    await audit(page, width);
  });
}

const SURFACES = [
  { name: 'the tools page reached from Más', path: '/', open: openTools },
  { name: 'the tools page loaded directly', path: '/tools', open: async () => undefined },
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
