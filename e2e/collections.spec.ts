import { Page, expect } from '@playwright/test';
import {
  LIBRARY_KEY,
  backupOf,
  chooseFile,
  downloadWith,
  everything,
  expansionKey,
  FINDING,
  open,
  test,
} from './support/backup';
import { flipCard } from './support/card';
import {
  MEGA,
  OTHER,
  OWN_COLLECTION,
  collection,
  grouped,
  openCollections,
  ownExpansion,
  packsUnder,
  save,
  storedLibrary,
  titles,
  uploadLogo,
} from './support/collections';
import { chooseLanguage } from './support/nav';
import { button, dialog, field, stored } from './support/own-list';
import { library } from './support/packs';

const MEGA_EXPANSIONS = [
  'MEGA×MEGA Parade',
  'Puños Fluidos',
  'Mega Sky Streak',
  'Dominio Delta',
  'Oscuridad Absoluta',
  'Caos Creciente',
  'Equilibrio Perfecto',
  'Héroes Ascendentes',
  'Fuegos Fantasmales',
  'Megaevolución',
];
const EX_STAR = 'ex★';
const GAME = '/?juego=mio';
const OWN_PAGE = '/juegos/mio/propia/';
const NEW_COLLECTION = 'new:collection';

const collectionSelect = (page: Page) =>
  dialog(page).getByRole('combobox', { name: 'Colección', exact: true });
const manage = async (page: Page) => {
  await button(page, 'Colecciones').click();
  await expect(dialog(page)).toBeVisible();
};
const editExpansion = async (page: Page) => {
  await button(page, 'Editar expansión').click();
  await expect(dialog(page)).toBeVisible();
};
const image = (page: Page, name: string) =>
  page.getByRole('main').getByRole('img', { name, exact: true });
const calculatorGroups = async (page: Page) => {
  await open(page, '/tools');
  await page.getByRole('button', { name: /^Expansión / }).click();
  return page.getByRole('listbox').getByRole('group');
};

const SCREENS = [
  ['mobile', { width: 360, height: 800 }],
  ['desktop', { width: 1280, height: 900 }],
] as const;

for (const [screen, viewport] of SCREENS) {
  test.describe(screen, () => {
    test.use({ viewport });

    test('[coleccion-expansiones] AC1 names the collection on the page of its expansion', async ({
      page,
    }) => {
      await open(page, '/juegos/pokemon/dominio-delta/');
      await expect(page.getByRole('main').getByText(MEGA, { exact: true })).toBeVisible();
    });

    test('[coleccion-expansiones] AC1 AC2b shows the ten packs under the Megaevolución logo', async ({
      page,
    }) => {
      await open(page, '/?juego=pokemon');
      await expect(image(page, MEGA)).toBeVisible();
      await expect(packsUnder(page, MEGA)).toHaveText(
        MEGA_EXPANSIONS.map((name) => new RegExp(name)),
      );
      await expect(packsUnder(page, OTHER)).toHaveText([
        /30\.º Aniversario/,
        /Gem Pack/,
        /Productos especiales/,
      ]);
    });

    test('[coleccion-expansiones] AC2 orders catalog collections, other expansions and own ones', async ({
      page,
    }) => {
      await openCollections(
        page,
        '/?juego=pokemon',
        library({
          games: [],
          collections: [collection('pokemon', 'clasicos', OWN_COLLECTION)],
          expansions: [
            ownExpansion('pokemon', 'antigua', 'Antigua', 'clasicos'),
            ownExpansion('pokemon', 'suelta', 'Suelta'),
            ownExpansion('pokemon', 'extra', 'Extra', 'megaevolucion'),
          ],
        }),
      );
      await expect(titles(page)).toHaveCount(4);
      await expect(titles(page).nth(0)).toHaveAccessibleName(EX_STAR);
      await expect(titles(page).nth(1)).toHaveAccessibleName(MEGA);
      await expect(titles(page).nth(2)).toHaveAccessibleName(OTHER);
      await expect(titles(page).nth(3)).toHaveAccessibleName(OWN_COLLECTION);
      await expect(packsUnder(page, MEGA).filter({ hasText: 'Extra' })).toHaveCount(1);
      await expect(packsUnder(page, OTHER).filter({ hasText: 'Suelta' })).toHaveCount(1);
      await expect(packsUnder(page, OWN_COLLECTION)).toHaveText([/Antigua/]);
    });

    test('[coleccion-expansiones] AC4 AC4c creates a collection with logo and assigns an expansion', async ({
      page,
    }) => {
      await openCollections(page, GAME, library());
      await expect(titles(page)).toHaveCount(0);
      await manage(page);
      await button(page, 'Nueva colección').click();
      await field(page, 'Nombre').fill(OWN_COLLECTION);
      await uploadLogo(page);
      await save(page);
      await expect(button(page, `Editar ${OWN_COLLECTION}`)).toBeVisible();
      await page.keyboard.press('Escape');

      await open(page, OWN_PAGE);
      await editExpansion(page);
      await collectionSelect(page).selectOption({ label: OWN_COLLECTION });
      await save(page);
      await expect(dialog(page)).toHaveCount(0);

      for (const visit of [() => open(page, GAME), () => page.reload()]) {
        await visit();
        await expect(image(page, OWN_COLLECTION)).toBeVisible();
        await expect(packsUnder(page, OWN_COLLECTION)).toHaveText([/Mi expansión/]);
      }
    });

    test('[coleccion-expansiones] AC4b creates the collection from the expansion form in one write', async ({
      page,
    }) => {
      await openCollections(page, OWN_PAGE, library());
      await editExpansion(page);
      await collectionSelect(page).selectOption(NEW_COLLECTION);
      await field(page, 'Nombre').last().fill('Con logo');
      await uploadLogo(page);
      await page.evaluate((key) => {
        const write = Storage.prototype.setItem;
        Storage.prototype.setItem = function (name: string, value: string) {
          if (name === key) {
            const total = Number(sessionStorage.getItem('writes') ?? 0);
            sessionStorage.setItem('writes', String(total + 1));
          }
          write.call(this, name, value);
        };
      }, LIBRARY_KEY);
      await save(page);
      await expect(dialog(page)).toHaveCount(0);

      await expect(page.getByRole('main').getByText('Con logo', { exact: true })).toBeVisible();
      expect(await page.evaluate(() => sessionStorage.getItem('writes'))).toBe('1');
      await open(page, GAME);
      await expect(image(page, 'Con logo')).toBeVisible();
      await expect(packsUnder(page, 'Con logo')).toHaveText([/Mi expansión/]);
    });

    test('[coleccion-expansiones] AC4b creates a collection without logo with a new expansion', async ({
      page,
    }) => {
      await openCollections(page, GAME, library());
      await button(page, 'Nueva expansión').click();
      await field(page, 'Nombre').fill('Recién salida');
      await collectionSelect(page).selectOption(NEW_COLLECTION);
      await field(page, 'Nombre').last().fill('Sin logo');
      await save(page);
      await expect(page).toHaveURL(/\/juegos\/mio\/recien-salida\/?$/);
      await open(page, GAME);
      await expect(packsUnder(page, 'Sin logo')).toHaveText([/Recién salida/]);
    });

    test('[coleccion-expansiones] AC4b saves nothing on cancel or with an invalid logo', async ({
      page,
    }) => {
      await openCollections(page, OWN_PAGE, library());
      const before = await everything(page);
      await editExpansion(page);
      await collectionSelect(page).selectOption(NEW_COLLECTION);
      await field(page, 'Nombre').last().fill('Descartada');
      await dialog(page)
        .getByRole('textbox', { name: 'Enlace de la imagen (http o https)' })
        .last()
        .fill('ftp://logo');
      await save(page);
      await expect(dialog(page)).toContainText('El enlace debe empezar por http:// o https://.');
      expect(await everything(page)).toEqual(before);
      await button(page, 'Cancelar').click();
      await expect(dialog(page)).toHaveCount(0);
      expect(await everything(page)).toEqual(before);
    });

    test('[coleccion-expansiones] AC4c creates, edits and deletes an empty collection', async ({
      page,
    }) => {
      await openCollections(page, '/?juego=vacio', library());
      await manage(page);
      await button(page, 'Nueva colección').click();
      await field(page, 'Nombre').fill('Vacía');
      await save(page);
      await button(page, 'Editar Vacía').click();
      await field(page, 'Nombre').fill('Renombrada');
      await save(page);
      await button(page, 'Borrar Renombrada').click();
      await button(page, 'Borrar').click();
      await expect(dialog(page)).toContainText(
        'Todavía no tienes colecciones propias en este juego.',
      );
      expect((await storedLibrary(page)).collections).toEqual([]);
    });

    test('[coleccion-expansiones] AC5 shows the new name and logo everywhere', async ({ page }) => {
      const renamed = 'Renombrada';
      const logo = 'https://img.test/nuevo.png';
      await openCollections(page, GAME);
      await manage(page);
      await button(page, `Editar ${OWN_COLLECTION}`).click();
      await field(page, 'Nombre').fill(renamed);
      await dialog(page)
        .getByRole('textbox', { name: 'Enlace de la imagen (http o https)' })
        .fill(logo);
      await save(page);
      await page.keyboard.press('Escape');

      await expect(image(page, renamed)).toHaveAttribute('src', logo);
      await open(page, OWN_PAGE);
      await expect(page.getByRole('main').getByText(renamed, { exact: true })).toBeVisible();
      await editExpansion(page);
      await expect(collectionSelect(page).getByRole('option', { selected: true })).toHaveText(
        renamed,
      );
      const groups = await calculatorGroups(page);
      await expect(
        groups.and(page.getByRole('group', { name: `Mi juego · ${renamed}` })),
      ).toHaveCount(1);
    });

    test('[coleccion-expansiones] AC6 deletes a collection keeping its expansions loose', async ({
      page,
    }) => {
      await openCollections(page, GAME);
      const before = await everything(page);
      await manage(page);
      await button(page, `Borrar ${OWN_COLLECTION}`).click();
      await button(page, 'Cancelar').click();
      expect(await everything(page)).toEqual(before);

      await button(page, `Borrar ${OWN_COLLECTION}`).click();
      await button(page, 'Borrar').click();
      await page.keyboard.press('Escape');
      await expect(titles(page)).toHaveCount(0);
      await expect(page.getByRole('link', { name: /Mi expansión/ })).toBeVisible();
      await expect(page.getByRole('link', { name: /Suelta/ })).toBeVisible();
      const { collections, expansions } = await storedLibrary(page);
      expect(collections).toEqual([]);
      expect(expansions.map((expansion: object) => 'collectionId' in expansion)).toEqual([
        false,
        false,
      ]);
    });

    for (const [kind, logo] of [
      ['without logo', ''],
      ['with a logo that does not load', 'https://img.test/roto.png'],
    ]) {
      test(`[coleccion-expansiones] AC8 reads the name of a collection ${kind}`, async ({
        page,
      }) => {
        await page.route('**/roto.png', (route) => route.fulfill({ status: 404 }));
        await openCollections(page, GAME, grouped(logo));
        await expect(titles(page).filter({ hasText: OWN_COLLECTION })).toBeVisible();
        await expect(titles(page).getByRole('img')).toHaveCount(0);
      });
    }

    test('[coleccion-expansiones] AC10 restores collections, logos and assignments', async ({
      page,
    }) => {
      await openCollections(page, '/data', grouped('https://img.test/logo.png'));
      const original = await storedLibrary(page);
      const file = await downloadWith(page, () => button(page, 'Exportar todo').click());
      await page.evaluate(() => localStorage.clear());
      await page.reload();
      await open(page);
      await chooseFile(page, file.text);
      await button(page, 'Importar').click();
      await expect(page.getByRole('status').filter({ hasText: 'Datos importados.' })).toBeVisible();

      const restored = await storedLibrary(page);
      expect(restored.collections).toEqual(original.collections);
      expect(restored.expansions).toEqual(original.expansions);
      await open(page, GAME);
      await expect(image(page, OWN_COLLECTION)).toHaveAttribute('src', 'https://img.test/logo.png');
      await expect(packsUnder(page, OWN_COLLECTION)).toHaveText([/Mi expansión/]);
    });

    test('[coleccion-expansiones] AC10 imports a file without collections as before', async ({
      page,
    }) => {
      await openCollections(page);
      const { collections } = await storedLibrary(page);
      await chooseFile(page, backupOf(FINDING));
      await button(page, 'Importar').click();
      await expect(page.getByRole('status').filter({ hasText: 'Datos importados.' })).toBeVisible();

      expect((await storedLibrary(page)).collections).toEqual(collections);
      expect((await stored(page, expansionKey('30-aniversario'))).findings).toEqual([FINDING]);
    });

    test('[coleccion-expansiones] AC11 groups the calculator options by collection', async ({
      page,
    }) => {
      await openCollections(page, '/data', library({ games: [], expansions: [] }));
      const groups = await calculatorGroups(page);
      await expect(groups).toHaveCount(3);
      await expect(groups.first()).toHaveAccessibleName(`Pokémon · ${EX_STAR}`);
      await expect(groups.nth(1)).toHaveAccessibleName(`Pokémon · ${MEGA}`);
      await expect(groups.nth(1).getByRole('option')).toHaveCount(MEGA_EXPANSIONS.length);
      await expect(groups.last()).toHaveAccessibleName(`Pokémon · ${OTHER}`);
    });

    test('[coleccion-expansiones] AC11 groups the destinations when copying a product', async ({
      page,
    }) => {
      const own = {
        name: 'Caja',
        packs: 10,
        pvp: null,
        extras: [],
        origin: '',
        language: 'ES',
        date: '',
        image: '',
      };
      await openCollections(page, OWN_PAGE, {
        ...library({
          collections: [collection('mio', 'clasicos', OWN_COLLECTION)],
          expansions: [
            ownExpansion('mio', 'propia', 'Mi expansión'),
            ownExpansion('mio', 'antigua', 'Antigua', 'clasicos'),
            ownExpansion('mio', 'suelta', 'Suelta'),
          ],
        }),
        'boostermath.v2.expansion.propia': {
          seedRevision: 1,
          seedKeys: [],
          findings: [],
          products: { 'propia/own-caja': { own } },
          rates: {},
        },
      });
      await flipCard(page, 'Caja');
      await button(page, 'Copiar a… Caja').click();
      const target = dialog(page).getByRole('combobox', { name: 'Expansión de destino' });
      await dialog(page)
        .getByRole('combobox', { name: 'Juego de destino' })
        .selectOption({ label: 'Mi juego' });

      const groups = target.locator('optgroup');
      await expect(groups).toHaveCount(2);
      await expect(groups.first()).toHaveAttribute('label', OTHER);
      await expect(groups.last()).toHaveAttribute('label', OWN_COLLECTION);
      await expect(groups.first().locator('option')).toHaveText(['Suelta']);
      await expect(groups.last().locator('option')).toHaveText(['Antigua']);
    });

    test('[coleccion-expansiones] AC12 shows English texts and the English catalog logo', async ({
      page,
    }) => {
      await open(page, '/?juego=pokemon');
      await chooseLanguage(page, 'en');
      await expect(image(page, MEGA)).toHaveAttribute('src', /megaevolucion-en\.webp$/);
      await expect(titles(page).filter({ hasText: 'Other expansions' })).toBeVisible();
      await button(page, 'Collections').click();
      await expect(page.getByRole('dialog', { name: 'Collections' })).toBeVisible();
      await expect(button(page, 'New collection')).toBeVisible();
    });
  });
}

test.describe('published HTML', () => {
  test.use({ javaScriptEnabled: false });

  test('[coleccion-expansiones] AC13 groups the catalog and holds no user data', async ({
    page,
    request,
  }) => {
    await page.goto('/');
    await expect(titles(page)).toHaveCount(3);
    await expect(titles(page).first()).toHaveAccessibleName(EX_STAR);
    await expect(titles(page).nth(1)).toHaveAccessibleName(MEGA);
    await expect(titles(page).last()).toHaveAccessibleName(OTHER);
    await expect(packsUnder(page, MEGA)).toHaveCount(MEGA_EXPANSIONS.length);
    const html = await (await request.get('/')).text();
    for (const data of [OWN_COLLECTION, 'Mi juego', 'boostermath.v2.library']) {
      expect(html).not.toContain(data);
    }
  });
});
