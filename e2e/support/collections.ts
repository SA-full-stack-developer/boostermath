import { Page, expect } from '@playwright/test';
import { LIBRARY_KEY, PHOTO, open } from './backup';
import { button, dialog } from './own-list';
import { library } from './packs';

export const MEGA = 'Megaevolución';
export const OTHER = 'Otras expansiones';
export const OWN_COLLECTION = 'Mis clásicos';

export const collection = (gameId: string, id: string, name: string, logo = '') => ({
  id,
  gameId,
  name,
  logo,
});

export const ownExpansion = (gameId: string, id: string, name: string, collectionId?: string) => ({
  id,
  gameId,
  name,
  query: id,
  series: '',
  logo: '',
  releases: [],
  ideal: 6,
  max: 7.5,
  rates: {},
  ...(collectionId && { collectionId }),
});

export const grouped = (logo = '') =>
  library({
    collections: [collection('mio', 'clasicos', OWN_COLLECTION, logo)],
    expansions: [
      ownExpansion('mio', 'propia', 'Mi expansión', 'clasicos'),
      ownExpansion('mio', 'suelta', 'Suelta'),
    ],
  });

const withCollections = (data: Record<string, unknown>) => ({
  ...data,
  [LIBRARY_KEY]: { collections: [], ...(data[LIBRARY_KEY] as object) },
});

export const openCollections = async (
  page: Page,
  path = '/data',
  data: Record<string, unknown> = grouped(),
) => {
  await page.addInitScript((entries) => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', 'yes');
    for (const [key, value] of Object.entries(entries)) {
      const v = 'collections' in (value as object) ? 2 : 1;
      localStorage.setItem(key, JSON.stringify({ v, data: value }));
    }
  }, withCollections(data));
  await open(page, path);
};

export const packsUnder = (page: Page, title: string) =>
  page
    .getByRole('main')
    .getByRole('heading', { level: 3, name: title, exact: true })
    .locator('xpath=following-sibling::ul[1]')
    .getByRole('link');

export const titles = (page: Page) =>
  page.getByRole('main').getByRole('heading', { level: 3 }).and(page.locator('h3:has(+ ul)'));

export const storedLibrary = (page: Page) =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{}').data, LIBRARY_KEY);

export const uploadLogo = async (page: Page, label = 'Subir imagen') => {
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    dialog(page).getByRole('button', { name: label, exact: true }).last().click(),
  ]);
  await chooser.setFiles({
    name: 'logo.png',
    mimeType: 'image/png',
    buffer: Buffer.from(PHOTO.split(',')[1], 'base64'),
  });
  await expect(dialog(page).getByRole('button', { name: 'Quitar imagen' }).last()).toBeVisible();
};

export const save = (page: Page) => button(page, 'Guardar').click();
