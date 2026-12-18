import { Page, expect, test as base } from '@playwright/test';
import { audit, button, dialog, stored } from './support/own-list';
import { chooseLanguage } from './support/nav';

const PIXEL = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
const SOURCE = '/juegos/mio/origen/';
const NAME = 'Caja propia';
const LONG = 'x'.repeat(120);
const expansionKey = (id: string) => `boostermath.v2.expansion.${id}`;
const expansion = (id: string, name: string) => ({
  id,
  gameId: 'mio',
  name,
  query: name,
  series: '',
  logo: '',
  releases: [],
  ideal: 6,
  max: 7.5,
  rates: {},
});
const library = (target: string) => ({
  games: [{ id: 'mio', name: 'Mi juego', icon: '🔥', image: '' }],
  gameEdits: {},
  hiddenGames: [],
  expansions: [expansion('origen', 'Origen'), expansion('destino', target)],
  expansionEdits: {},
  game: '',
  expansion: '',
  lastExpansions: {},
  recentExpansions: [],
});
const own = (name: string) => ({
  own: {
    name,
    packs: 10,
    pvp: { amount: 90, currency: 'EUR' },
    extras: [],
    origin: 'Tienda oficial',
    language: 'ES',
    date: '',
    image: '',
  },
});
const owned = (name: string, target = 'Destino') => ({
  'boostermath.v2.library': library(target),
  [expansionKey('origen')]: {
    seedRevision: 1,
    seedKeys: [],
    findings: [],
    rates: {},
    products: { 'origen/own-caja': own(name), 'origen/own-otra': own('Otra caja') },
  },
});

const test = base.extend<{ errors: string[] }>({
  errors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.route(
        (url) => url.hostname !== 'localhost',
        (route) => route.fulfill({ contentType: 'image/gif', body: PIXEL }),
      );
      await use(errors);
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

const open = async (page: Page, data: Record<string, unknown>) => {
  await page.addInitScript((entries) => {
    if (localStorage.length) return;
    for (const [key, value] of Object.entries(entries)) {
      localStorage.setItem(key, JSON.stringify({ v: 1, data: value }));
    }
  }, data);
  await page.goto(SOURCE);
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  await page.waitForLoadState('networkidle');
};
const item = (page: Page, name: string) =>
  page.getByRole('listitem').filter({ has: page.getByRole('heading', { name, exact: true }) });
const tabTo = async (page: Page, target: ReturnType<Page['locator']>) => {
  for (let step = 0; step < 40; step++) {
    if (await target.evaluate((element) => element === document.activeElement)) return;
    await page.keyboard.press('Tab');
  }
  await expect(target).toBeFocused();
};
const press = async (page: Page, target: ReturnType<Page['locator']>) => {
  await target.focus();
  await page.keyboard.press('Enter');
};
const fillByKeyboard = async (page: Page, action: 'copy' | 'move') => {
  await item(page, NAME).getByText('Detalles').click();
  const opener = button(page, `${action === 'copy' ? 'Copiar a…' : 'Mover a…'} ${NAME}`);
  await press(page, opener);
  const target = dialog(page).getByRole('combobox', { name: 'Expansión de destino' });
  await tabTo(page, target);
  await page.keyboard.type('Destino');
  await expect(target).toHaveValue('destino');
  await tabTo(page, dialog(page).getByRole('button', { name: 'Guardar' }));
  return opener;
};

for (const width of [360, 1280]) {
  test.describe(`at ${width} px`, () => {
    test.use({ viewport: { width, height: 740 } });

    test('AC11 copies with the keyboard and gives the focus back to the button', async ({
      page,
    }) => {
      await open(page, owned(NAME));
      const opener = await fillByKeyboard(page, 'copy');
      await audit(page, width);
      await page.keyboard.press('Enter');
      await expect(dialog(page)).toHaveCount(0);
      await expect(opener).toBeFocused();
      await expect(page.getByRole('main')).toContainText('se ha copiado');
      await audit(page, width);
    });

    test('AC11 moves with the keyboard and gives the focus to the count', async ({ page }) => {
      await open(page, owned(NAME));
      await fillByKeyboard(page, 'move');
      await audit(page, width);
      await page.keyboard.press('Enter');
      await expect(dialog(page)).toHaveCount(0);
      await expect(item(page, NAME)).toHaveCount(0);
      await expect(page.locator('app-product-count')).toBeFocused();
      await audit(page, width);
    });

    test('AC11 closes with Escape and gives the focus back to the button', async ({ page }) => {
      await open(page, owned(NAME));
      await item(page, NAME).getByText('Detalles').click();
      const opener = button(page, `Mover a… ${NAME}`);
      await press(page, opener);
      await expect(dialog(page)).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(dialog(page)).toHaveCount(0);
      await expect(opener).toBeFocused();
    });

    test('AC11 fits long names without spaces', async ({ page }) => {
      await open(page, owned(LONG, LONG));
      await item(page, LONG).getByText('Detalles').click();
      await button(page, `Mover a… ${LONG}`).click();
      await dialog(page)
        .getByRole('combobox', { name: 'Expansión de destino' })
        .selectOption('destino');
      await audit(page, width);
      const overflow = await dialog(page).evaluate(
        (element) => element.scrollWidth - element.clientWidth,
      );
      expect(overflow).toBe(0);
      await dialog(page).getByRole('button', { name: 'Guardar' }).click();
      await expect(page.getByRole('main')).toContainText('se ha movido');
      await audit(page, width);
    });

    test('AC10 translates the form and the notice, not what the user wrote', async ({ page }) => {
      await open(page, owned(NAME));
      await chooseLanguage(page, 'en');
      await item(page, NAME).getByText('Details').click();
      await button(page, `Move to… ${NAME}`).click();
      await expect(dialog(page)).toContainText(`Move “${NAME}”`);
      await expect(dialog(page)).toContainText('The product will no longer be in “Origen”.');
      await expect(dialog(page).getByRole('option', { name: 'New expansion' })).toHaveCount(1);
      await audit(page, width);
      await dialog(page)
        .getByRole('combobox', { name: 'Destination game' })
        .selectOption({ label: 'Mi juego' });
      await dialog(page)
        .getByRole('combobox', { name: 'Destination expansion' })
        .selectOption({ label: 'Destino' });
      await dialog(page).getByRole('button', { name: 'Save' }).click();
      await expect(page.getByRole('main')).toContainText(
        `“${NAME}” was moved to Mi juego · Destino.`,
      );
      await expect(page.getByRole('link', { name: 'Go to the destination' })).toBeVisible();
      expect((await stored(page, expansionKey('destino'))).products).toHaveProperty(
        'destino/own-caja-propia',
      );
    });
  });
}
