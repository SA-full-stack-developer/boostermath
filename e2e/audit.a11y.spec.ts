import { Locator, Page, expect, test as base } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { CATALOG_PAGE, FINDING, SEED, backupOf, expansionKey, jsonFile } from './support/backup';
import { audit, button, dialog as anyDialog, heading } from './support/own-list';
import { flipCard, openFindings } from './support/card';
import { chooseLanguage, openRates, openTools } from './support/nav';

const PIXEL = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');
const LANGUAGES = ['es', 'en'] as const;
const WIDTHS = [360, 1280];
const ETB = 'ETB 9 sobres';
const OWN_PRODUCT = 'Caja propia';
const OWN_PAGE = '/juegos/mio/origen/';

type Language = (typeof LANGUAGES)[number];
type Translate = (key: string, params?: Record<string, string | number>) => string;

const translator = (language: Language): Translate => {
  const texts = JSON.parse(readFileSync(`src/app/core/i18n/${language}.json`, 'utf8'));
  return (key, params = {}) => {
    let node = texts;
    for (const part of key.split('.')) node = node[part];
    return Object.entries(params).reduce(
      (text, [name, value]) => text.replace(`{{${name}}}`, String(value)),
      node as string,
    );
  };
};

const expansion = (id: string, name: string) => ({
  id,
  gameId: 'mio',
  name,
  query: id,
  series: '',
  logo: '',
  releases: [],
  ideal: 6,
  max: 7.5,
  rates: {},
});
const DATA = {
  ...SEED,
  'boostermath.v2.library': {
    ...SEED['boostermath.v2.library'],
    expansions: [expansion('origen', 'Origen'), expansion('destino', 'Destino')],
  },
  [expansionKey('30-aniversario')]: {
    seedRevision: 1,
    seedKeys: [],
    rates: {},
    findings: [
      {
        ...FINDING,
        price: 17.99,
        notes: 'Última unidad',
        history: [{ price: 25, at: 0 }],
        updatedAt: 1_700_000_000_000,
      },
      { ...FINDING, shop: 'Otra tienda', url: '', price: 60, isAvailable: false },
    ],
    products: {
      [FINDING.productId]: { isFavorite: true, priority: 1, isWished: true, notes: 'Nota' },
      '30-aniversario/minilata-2-sobres': { isObtained: true },
    },
  },
  [expansionKey('origen')]: {
    seedRevision: 1,
    seedKeys: [],
    rates: {},
    findings: [
      { ...FINDING, productId: 'origen/own-caja', price: 1334, updatedAt: 1_700_000_000_000 },
    ],
    products: {
      'origen/own-caja': {
        own: {
          name: OWN_PRODUCT,
          packs: 0,
          pvp: { amount: 100, currency: 'EUR' },
          extras: [],
          origin: 'Tienda oficial',
          language: 'ES',
          date: '',
          image: '',
        },
      },
    },
  },
  'boostermath.v2.calendar': {
    mine: [
      {
        id: 'm1',
        date: new Date().toLocaleDateString('sv'),
        title: 'Recoger reserva',
        color: '#336699',
      },
    ],
    hidden: [],
  },
};
const DAMAGED = { ...DATA, [expansionKey('30-aniversario')]: { seedRevision: 'x' } };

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
test.use({ reducedMotion: 'reduce' });

const load = async (page: Page, path: string) => {
  await page.goto(path);
  await expect(page.locator('app-root')).not.toHaveAttribute('ngh');
  await page.waitForLoadState('networkidle');
};
const open = async (
  page: Page,
  path: string,
  language: Language,
  data: Record<string, unknown> = DATA,
) => {
  await page.addInitScript(
    (entries) => {
      if (sessionStorage.getItem('seeded')) return;
      sessionStorage.setItem('seeded', 'yes');
      for (const [key, value] of entries) {
        localStorage.setItem(key as string, JSON.stringify({ v: 1, data: value }));
      }
    },
    [...Object.entries(data), ['boostermath.v2.language', language]],
  );
  await load(page, path);
  await expect(page.locator('html')).toHaveAttribute('lang', language);
};
const dialog = (page: Page) => anyDialog(page).last();
const item = (page: Page, name: string) =>
  page.getByRole('listitem').filter({ has: page.getByRole('heading', { name, exact: true }) });
const press = (page: Page, name: string) => button(page, name).click();
const overflowing = (container: Locator) =>
  container.evaluate((root) =>
    [root, ...root.querySelectorAll('*')]
      .filter(
        (element) =>
          !element.matches('input, textarea, select') &&
          (element === root || ['auto', 'scroll'].includes(getComputedStyle(element).overflowX)) &&
          element.scrollWidth > element.clientWidth,
      )
      .map((element) => `${element.tagName} ${element.className}`),
  );

interface Screen {
  name: string;
  path: string;
  title: (t: Translate) => string;
  content?: string;
}

const screens: Screen[] = [
  { name: 'home', path: '/', title: (t) => t('home.meta.title') },
  {
    name: 'game',
    path: '/juegos/pokemon/',
    title: (t) => t('catalog.gameMeta.title', { game: 'Pokémon' }),
  },
  {
    name: 'expansion',
    path: CATALOG_PAGE,
    title: (t) => t('catalog.expansionMeta.title', { name: 'Mi aniversario' }),
  },
  {
    name: 'favorites',
    path: '/favorites',
    title: (t) => t('catalog.marks.favorite.metaTitle'),
    content: ETB,
  },
  {
    name: 'wishlist',
    path: '/wishlist',
    title: (t) => t('catalog.marks.wished.metaTitle'),
    content: ETB,
  },
  {
    name: 'obtained',
    path: '/obtained',
    title: (t) => t('catalog.marks.obtained.metaTitle'),
    content: 'Minilata 2 sobres',
  },
  {
    name: 'calendar',
    path: '/calendar',
    title: (t) => t('calendar.page.metaTitle'),
    content: 'Recoger reserva',
  },
  { name: 'news', path: '/news', title: (t) => t('news.page.metaTitle'), content: 'Mi tienda' },
  { name: 'data', path: '/data', title: (t) => t('data.page.metaTitle') },
  { name: 'calculator', path: '/calculadora/', title: (t) => t('tools.page.meta.title') },
  { name: 'glossary', path: '/glosario/', title: (t) => t('pages.glossary.meta.title') },
  { name: 'faq', path: '/faq/', title: (t) => t('pages.faq.meta.title') },
  {
    name: 'methodology',
    path: '/metodologia/',
    title: (t) => t('pages.methodology.meta.title'),
  },
  { name: 'about', path: '/sobre/', title: (t) => t('pages.about.meta.title') },
  { name: 'legal', path: '/aviso-legal/', title: (t) => t('pages.legal.meta.title') },
  { name: 'privacy', path: '/privacidad/', title: (t) => t('pages.privacy.meta.title') },
  { name: 'cookies', path: '/cookies/', title: (t) => t('pages.cookies.meta.title') },
  { name: 'terms', path: '/condiciones/', title: (t) => t('pages.terms.meta.title') },
  { name: 'not found', path: '/no-existe', title: (t) => t('notFound.meta.title') },
];

interface Dialog {
  name: string;
  path: string;
  data?: Record<string, unknown>;
  text: (t: Translate) => string;
  show: (page: Page, t: Translate) => Promise<void>;
}

const productAction = (page: Page, product: string, action: string) =>
  press(page, `${action} ${product}`);
const save = (page: Page, t: Translate) =>
  dialog(page)
    .getByRole('button', { name: t('common.form.save'), exact: true })
    .click();
const addProduct = async (page: Page, t: Translate) => {
  await press(page, t('catalog.edit.product.add'));
  await dialog(page)
    .getByRole('textbox', { name: t('catalog.edit.product.name'), exact: true })
    .fill('Nueva caja');
  await dialog(page)
    .getByRole('textbox', { name: t('catalog.edit.product.packs'), exact: true })
    .fill('4');
  await save(page, t);
};
const emptyForm = async (page: Page, t: Translate, opener: string) => {
  await press(page, opener);
  await save(page, t);
  await expect(dialog(page).getByText(t('common.form.required')).first()).toBeVisible();
};

const dialogs: Dialog[] = [
  {
    name: 'tools panel',
    path: '/',
    text: (t) => t('tools.rates.scope'),
    show: async (page) => {
      await openTools(page);
      await openRates(page);
    },
  },
  {
    name: 'game form',
    path: '/',
    text: (t) => t('catalog.edit.game.new'),
    show: (page, t) => emptyForm(page, t, t('catalog.edit.game.new')),
  },
  {
    name: 'expansion form',
    path: '/juegos/pokemon/',
    text: (t) => t('catalog.edit.expansion.new'),
    show: (page, t) => emptyForm(page, t, t('catalog.edit.expansion.new')),
  },
  {
    name: 'product form',
    path: CATALOG_PAGE,
    text: (t) => t('catalog.edit.product.new'),
    show: async (page, t) => {
      await press(page, t('catalog.edit.product.add'));
      await press(page, t('catalog.edit.product.addExtra'));
      await save(page, t);
      await expect(dialog(page).getByText(t('common.form.required')).first()).toBeVisible();
    },
  },
  {
    name: 'finding form',
    path: CATALOG_PAGE,
    text: (t) => t('catalog.edit.finding.url'),
    show: async (page, t) => {
      await openFindings(page, ETB);
      await dialog(page)
        .getByRole('button', { name: t('catalog.finding.add') })
        .click();
      await save(page, t);
      await expect(dialog(page).getByText(t('common.form.required')).first()).toBeVisible();
    },
  },
  {
    name: 'notes',
    path: CATALOG_PAGE,
    text: (t) => t('catalog.edit.product.notesField'),
    show: async (page, t) => {
      await flipCard(page, ETB);
      await productAction(page, ETB, t('catalog.edit.product.editNotes'));
    },
  },
  {
    name: 'photo',
    path: CATALOG_PAGE,
    text: (t) => t('catalog.edit.product.photoField'),
    show: async (page, t) => {
      await flipCard(page, ETB);
      await productAction(page, ETB, t('catalog.edit.product.photo'));
    },
  },
  {
    name: 'copy',
    path: OWN_PAGE,
    text: (t) => t('catalog.transfer.copyHeading', { name: OWN_PRODUCT }),
    show: async (page, t) => {
      await flipCard(page, OWN_PRODUCT);
      await productAction(page, OWN_PRODUCT, t('catalog.transfer.copy'));
    },
  },
  {
    name: 'move',
    path: OWN_PAGE,
    text: (t) => t('catalog.transfer.moveHeading', { name: OWN_PRODUCT }),
    show: async (page, t) => {
      await flipCard(page, OWN_PRODUCT);
      await productAction(page, OWN_PRODUCT, t('catalog.transfer.move'));
    },
  },
  {
    name: 'hide game',
    path: '/juegos/pokemon/',
    text: (t) => t('catalog.edit.game.hideMessage', { name: 'Pokémon' }),
    show: (page, t) => press(page, t('catalog.edit.game.hide')),
  },
  {
    name: 'delete game',
    path: '/juegos/mio/',
    text: (t) =>
      t('catalog.edit.game.deleteMessage', { name: 'Mi juego', expansions: 'Origen, Destino' }),
    show: (page, t) => press(page, t('catalog.edit.game.delete')),
  },
  {
    name: 'delete expansion',
    path: OWN_PAGE,
    text: (t) => t('catalog.edit.expansion.deleteMessage', { name: 'Origen' }),
    show: (page, t) => press(page, t('catalog.edit.expansion.delete')),
  },
  {
    name: 'restore expansion',
    path: CATALOG_PAGE,
    text: (t) => t('catalog.edit.expansion.restoreMessage', { name: 'Mi aniversario' }),
    show: (page, t) => press(page, t('catalog.edit.expansion.restore')),
  },
  {
    name: 'delete product',
    path: OWN_PAGE,
    text: (t) => t('catalog.edit.product.deleteMessage', { name: OWN_PRODUCT }),
    show: async (page, t) => {
      await flipCard(page, OWN_PRODUCT);
      await productAction(page, OWN_PRODUCT, t('catalog.edit.product.delete'));
    },
  },
  {
    name: 'restore product',
    path: CATALOG_PAGE,
    text: (t) => t('catalog.edit.product.restoreMessage', { name: ETB }),
    show: async (page, t) => {
      await flipCard(page, ETB);
      await productAction(page, ETB, t('catalog.edit.product.edit'));
      await dialog(page)
        .getByRole('textbox', { name: t('catalog.edit.product.packs'), exact: true })
        .fill('10');
      await save(page, t);
      await expect(dialog(page)).toHaveCount(0);
      await productAction(page, ETB, t('catalog.edit.product.restore'));
    },
  },
  {
    name: 'delete finding',
    path: CATALOG_PAGE,
    text: (t) => t('catalog.finding.deleteMessage', { shop: 'Tienda', price: '17,99' }),
    show: async (page, t) => {
      await openFindings(page, ETB);
      await press(page, `${t('catalog.finding.delete')} Tienda`);
    },
  },
  {
    name: 'first finding',
    path: CATALOG_PAGE,
    text: (t) => t('catalog.edit.product.firstFindingMessage', { name: 'Nueva caja' }),
    show: addProduct,
  },
  {
    name: 'hide from a list',
    path: '/news',
    text: (t) => t('common.own.hideTitle'),
    show: (page, t) =>
      page
        .getByRole('main')
        .getByRole('button', { name: new RegExp(`^${t('common.own.hide')} `) })
        .first()
        .click(),
  },
  {
    name: 'remove from a list',
    path: '/news',
    text: (t) => t('common.own.removeMessage', { name: 'Mi tienda' }),
    show: (page, t) => press(page, `${t('common.own.remove')} Mi tienda`),
  },
  {
    name: 'incomplete export',
    path: '/data',
    data: DAMAGED,
    text: (t) => t('data.incomplete.heading'),
    show: (page, t) => press(page, t('data.export.all')),
  },
  {
    name: 'import',
    path: '/data',
    text: (t) => t('data.import.heading'),
    show: async (page, t) => {
      const [chooser] = await Promise.all([
        page.waitForEvent('filechooser'),
        press(page, t('data.import.file')),
      ]);
      await chooser.setFiles(jsonFile(backupOf({ ...FINDING, price: 60 })));
    },
  },
  {
    name: 'reset data',
    path: '/data',
    data: DAMAGED,
    text: (t) => t('data.reset.message'),
    show: (page, t) => press(page, t('data.reset.all')),
  },
  {
    name: 'reset expansion',
    path: CATALOG_PAGE,
    text: (t) => t('catalog.expansion.resetMessage', { name: 'Mi aniversario' }),
    show: (page, t) => press(page, t('catalog.expansion.reset')),
  },
  {
    name: 'load error',
    path: '/',
    text: (t) => t('common.form.loadFailed'),
    show: async (page, t) => {
      await page.route(/\.js$/, (route) => route.abort());
      await press(page, t('catalog.edit.game.new'));
    },
  },
];

for (const language of LANGUAGES) {
  const t = translator(language);

  for (const width of WIDTHS) {
    test.describe(`${language} at ${width} px`, () => {
      test.use({ viewport: { width, height: 740 } });

      for (const { name, path, title, content } of screens) {
        test(`AC9 the ${name} screen passes the audit`, async ({ page }) => {
          await open(page, path, language);
          await expect(heading(page)).toBeVisible();
          await expect(page).toHaveTitle(title(t));
          if (content)
            await expect(
              page.getByRole('main').getByText(content, { exact: true }).first(),
            ).toBeVisible();
          await audit(page, width);
        });
      }

      for (const { name, path, data, text, show } of dialogs) {
        test(`AC9 the ${name} dialog passes the audit`, async ({ page }) => {
          await page.addInitScript(() => (window.requestIdleCallback = () => 0));
          await open(page, path, language, data);
          await show(page, t);
          await expect(dialog(page)).toContainText(text(t));
          await audit(page, width);
        });
      }
    });
  }

  test.describe(`${language} at 320 px`, () => {
    test.use({ viewport: { width: 320, height: 640 } });

    for (const { name, path } of screens) {
      test(`AC10 the ${name} screen has no horizontal scroll`, async ({ page }) => {
        await open(page, path, language);
        await expect(heading(page)).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
          320,
        );
      });
    }

    for (const { name, path, data, text, show } of dialogs) {
      test(`AC10 the ${name} dialog has no horizontal scroll`, async ({ page }) => {
        await page.addInitScript(() => (window.requestIdleCallback = () => 0));
        await open(page, path, language, data);
        await show(page, t);
        await expect(dialog(page)).toContainText(text(t));
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
          320,
        );
        expect(await overflowing(dialog(page))).toEqual([]);
      });
    }
  });

  test(`AC8 shows the percentage and the price in ${language}`, async ({ page }) => {
    await open(page, OWN_PAGE, language);
    const [typed, found] = language === 'es' ? ['+12.345 %', '+1234 %'] : ['+12,345%', '+1,234%'];
    const product = item(page, OWN_PRODUCT);
    await product.getByRole('textbox').first().fill('12445');
    await expect(product.getByRole('status')).toContainText(typed);
    await expect(product).toContainText(t('catalog.product.pvp', { price: '100,00' }));
    await openFindings(page, OWN_PRODUCT);
    const finding = dialog(page).getByRole('listitem').filter({ hasText: FINDING.shop });
    await expect(finding).toContainText(found);
    await expect(finding).toContainText('1.334,00');
  });
}

test.describe('with an English browser', () => {
  test.use({ locale: 'en-US' });

  test('AC13 starts in Spanish and remembers English', async ({ page }) => {
    await load(page, '/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(page).toHaveTitle(translator('es')('home.meta.title'));
    await chooseLanguage(page, 'en');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await load(page, '/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page).toHaveTitle(translator('en')('home.meta.title'));
  });
});
