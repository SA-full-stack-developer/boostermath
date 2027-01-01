import { createProduct } from '@core/data/product/product-edit';
import { expansionDefinition } from '@core/data/user/user-data';
import { readBackup } from './backup-format';

const PHOTO = 'data:image/svg+xml;base64,PHN2Zy8+';
const OWN = {
  name: 'Caja',
  packs: 6,
  pvp: { amount: 20, currency: 'JPY' },
  extras: [{ description: 'Promo', values: [{ language: 'JP', euros: 0 }, { euros: 2 }] }],
  origin: 'Japón',
  language: 'JP',
  date: '2026-01-31',
  image: 'assets/products/box.webp',
};
const FINDING = {
  productId: 'base/box',
  shop: 'Tienda',
  price: 9.5,
  url: 'https://shop.test/box',
  isAvailable: true,
  language: '',
  notes: '',
  history: [{ price: 10, at: 0 }],
  updatedAt: 1,
};
const RELEASES = [{ region: 'ES', date: '' }];
const GAME = { name: 'Propio', icon: '🎲', image: '' };

const backup = () => ({
  format: 'boostermath-backup',
  version: 1,
  scope: 'all',
  exportedAt: 1,
  games: [{ id: 'mio', ...GAME }],
  gameEdits: { pokemon: GAME },
  hiddenGames: ['lorcana'],
  expansions: [
    {
      id: 'mia',
      gameId: 'mio',
      name: 'Mía',
      query: '',
      series: '',
      logo: 'https://img.test/a.png',
      releases: RELEASES,
      ideal: 6,
      max: 6,
      rates: { JPY: 170 },
    },
  ],
  expansionEdits: { base: { name: 'Otra', series: '', logo: PHOTO, releases: RELEASES } },
  data: {
    base: {
      seedRevision: 1,
      seedKeys: ['["base/box"]'],
      findings: [FINDING],
      products: {
        'base/own-caja': { own: OWN, isFavorite: true, priority: 1, isWished: true },
        'base/box': {
          edits: { pvp: null, date: '' },
          hasExtras: false,
          isObtained: true,
          notes: 'nota',
          photo: PHOTO,
        },
      },
      ideal: 5,
      max: 7,
    },
  },
  calendar: {
    mine: [{ id: 'm1', date: '2026-02-01', title: 'Salida', color: '#aabbcc' }],
    hidden: ['s|2026-01-01|x'],
  },
  news: { mine: [{ name: 'Web', url: 'https://news.test/' }], hidden: [] },
  rates: { JPY: 180 },
});

type Path = (string | number)[];

const withValue = (path: Path, value: unknown) => {
  const file = structuredClone(backup());
  const parent = path
    .slice(0, -1)
    .reduce<object>((node, key) => Reflect.get(node, key) as object, file);
  Object.defineProperty(parent, path[path.length - 1], {
    value,
    enumerable: true,
    writable: true,
    configurable: true,
  });
  return file;
};

const objectsIn = (data: unknown): object[] =>
  typeof data === 'object' && data !== null
    ? [data, ...Object.values(data).flatMap(objectsIn)]
    : [];

const EXPANSION: Path = ['data', 'base'];
const PRODUCT: Path = [...EXPANSION, 'products', 'base/own-caja'];
const FOUND: Path = [...EXPANSION, 'findings', 0];
const INFO: Path = ['expansions', 0];

describe('readBackup', () => {
  it('AC5 returns every known field of a valid file and nothing discarded', () => {
    expect(readBackup(backup())).toEqual({
      ...backup(),
      discarded: { findings: 0, marks: 0 },
    });
  });

  it('AC5 builds a new object with no reference to the input', () => {
    const input = backup();
    const inputObjects = new Set(objectsIn(input));
    expect(objectsIn(readBackup(input)).filter((node) => inputObjects.has(node))).toEqual([]);
  });

  it('AC5 ignores and does not keep what it does not know', () => {
    const file = withValue([...PRODUCT, 'own', 'extra'], 'x');
    Object.assign(file, { lastExpansions: {}, extra: 1, rates: { JPY: 180, USD: 2 } });
    Object.assign(file.data.base, { rates: { JPY: 1 } });
    expect(readBackup(file)).toEqual({ ...backup(), discarded: { findings: 0, marks: 0 } });
  });

  it('AC5 accepts a file of one expansion without lists or rates', () => {
    const { calendar, news, rates, ...rest } = backup();
    expect([calendar, news, rates]).not.toContain(undefined);
    expect(readBackup({ ...rest, scope: 'expansion' })).toEqual({
      ...rest,
      scope: 'expansion',
      discarded: { findings: 0, marks: 0 },
    });
  });

  it('AC5 accepts a history of ten entries', () => {
    const file = withValue([...FOUND, 'history'], Array(10).fill({ price: 1, at: 0 }));
    expect(readBackup(file)).not.toBe('invalid');
  });

  it('AC5 reports a newer version without reading the rest', () => {
    expect(readBackup({ format: 'boostermath-backup', version: 2, data: 7 })).toBe('newer');
  });

  it.each([null, [], 'x', 1])('AC5 rejects %j as a file', (data) =>
    expect(readBackup(data)).toBe('invalid'),
  );

  it.each<[string, Path, unknown]>([
    ['another format', ['format'], 'other'],
    ['an older version', ['version'], 0],
    ['a textual version', ['version'], '2'],
    ['an unknown scope', ['scope'], 'game'],
    ['a missing section', ['games'], undefined],
    ['a section of another type', ['hiddenGames'], {}],
    ['a textual price', [...FOUND, 'price'], '9'],
    ['an infinite price', [...FOUND, 'price'], Infinity],
    ['too long a history', [...FOUND, 'history'], Array(11).fill({ price: 1, at: 0 })],
    ['a currency that is not a code', [...PRODUCT, 'own', 'pvp', 'currency'], 'euro'],
    ['a textual priority', [...PRODUCT, 'priority'], '1'],
    ['a textual seed revision', [...EXPANSION, 'seedRevision'], '1'],
    ['an infinite ideal', [...EXPANSION, 'ideal'], Infinity],
    ['a numeric date', [...PRODUCT, 'own', 'date'], 2026],
    ['a numeric name', [...PRODUCT, 'own', 'name'], 1],
    ['textual packs', [...PRODUCT, 'own', 'packs'], '6'],
    ['infinite packs', [...PRODUCT, 'own', 'packs'], Infinity],
    ['a numeric language', [...PRODUCT, 'own', 'language'], 1],
    ['a textual mark', [...PRODUCT, 'isFavorite'], 'yes'],
    ['a rate of zero', ['rates', 'JPY'], 0],
    ['a javascript logo of an own expansion', [...INFO, 'logo'], 'javascript:alert(1)'],
    ['a blob image', [...PRODUCT, 'own', 'image'], 'blob:https://a.test/x'],
    ['a negative rate', ['rates', 'JPY'], -1],
    ['a rate of zero in an own expansion', [...INFO, 'rates', 'JPY'], 0],
    ['a negative history date', [...FOUND, 'history', 0, 'at'], -1],
    ['a negative update date', [...FOUND, 'updatedAt'], -1],
    ['a negative export date', ['exportedAt'], -1],
    ['a javascript link', [...FOUND, 'url'], 'javascript:alert(1)'],
    ['a link without slashes', ['news', 'mine', 0, 'url'], 'https:news.test'],
    ['an empty site link', ['news', 'mine', 0, 'url'], ''],
    ['an HTML data image', [...PRODUCT, 'own', 'image'], 'data:text/html;base64,PGI+'],
    ['a javascript photo', [...PRODUCT, 'photo'], 'javascript:alert(1)'],
    ['a javascript game image', ['games', 0, 'image'], 'javascript:alert(1)'],
    ['a javascript logo', ['expansionEdits', 'base', 'logo'], 'javascript:alert(1)'],
    ['an id with spaces', ['games', 0, 'id'], 'mi juego'],
    ['an id that starts with a symbol', [...INFO, 'gameId'], '-mio'],
    ['an empty hidden id', ['hiddenGames', 0], ''],
    ['a finding product with a symbol first', [...FOUND, 'productId'], '.box'],
    ['a data key with spaces', ['data', 'mi base'], backup().data.base],
    ['a product key with a symbol first', [...EXPANSION, 'products', '/box'], {}],
    ['a rate key with spaces', ['rates', 'J P'], 1],
    ['a calendar id of constructor', ['calendar', 'mine', 0, 'id'], 'constructor'],
    ['a __proto__ key', [...EXPANSION, 'products', '__proto__'], {}],
    ['a constructor key', ['gameEdits', 'constructor'], GAME],
    ['a prototype key in an unknown field', ['extra'], { deep: [{ prototype: 1 }] }],
  ])('AC6 rejects %s', (_, path, value) => {
    expect(readBackup(withValue(path, value))).toBe('invalid');
  });

  it.each<[string, Path, unknown]>([
    ['an SVG photo from the old app', [...PRODUCT, 'photo'], PHOTO],
    ['a long note', [...PRODUCT, 'notes'], 'n'.repeat(5000)],
    ['a long name', [...PRODUCT, 'own', 'name'], 'n'.repeat(500)],
    ['a long shop', [...FOUND, 'shop'], 's'.repeat(500)],
    ['a long origin', [...PRODUCT, 'own', 'origin'], 'o'.repeat(500)],
    ['a large uploaded photo', [...PRODUCT, 'photo'], `data:image/png;base64,${'A'.repeat(5e6)}`],
    ['a finding without link', [...FOUND, 'url'], ''],
    ['a finding link URL cannot read', [...FOUND, 'url'], 'https://'],
    ['a site link URL cannot read', ['news', 'mine', 0, 'url'], 'http://'],
    ['an image link URL cannot read', [...PRODUCT, 'own', 'image'], 'https://'],
    ['a product without PVP', [...PRODUCT, 'own', 'pvp'], null],
    ['zero packs', [...PRODUCT, 'own', 'packs'], 0],
    ['fractional packs', [...PRODUCT, 'own', 'packs'], 1.5],
    ['a PVP of zero', [...PRODUCT, 'own', 'pvp', 'amount'], 0],
    ['another currency', [...PRODUCT, 'own', 'pvp', 'currency'], 'USD'],
    ['another product language', [...PRODUCT, 'own', 'language'], 'FR'],
    ['another finding language', [...FOUND, 'language'], 'FR'],
    ['another extra language', [...PRODUCT, 'own', 'extras', 0, 'values', 0, 'language'], 'FR'],
    ['an ideal above the max', [...EXPANSION, 'ideal'], 8],
    ['an own expansion with ideal above the max', [...INFO, 'ideal'], 7],
    ['an empty game name', ['games', 0, 'name'], '  '],
    ['an empty edited game name', ['gameEdits', 'pokemon', 'name'], ''],
    ['an empty expansion name', [...INFO, 'name'], ''],
    ['an empty edited expansion name', ['expansionEdits', 'base', 'name'], ' '],
    ['an empty product name', [...PRODUCT, 'own', 'name'], ''],
    ['an empty calendar title', ['calendar', 'mine', 0, 'title'], ''],
    ['an empty site name', ['news', 'mine', 0, 'name'], ''],
    ['an impossible product date', [...PRODUCT, 'own', 'date'], '2026-02-30'],
    ['a malformed release date', [...INFO, 'releases', 0, 'date'], '2026'],
    ['a malformed calendar date', ['calendar', 'mine', 0, 'date'], 'mañana'],
    ['a finding price of zero', [...FOUND, 'price'], 0],
    ['a negative finding price', [...FOUND, 'price'], -1],
    ['a negative history price', [...FOUND, 'history', 0, 'price'], -1],
    ['a negative PVP', [...PRODUCT, 'own', 'pvp', 'amount'], -1],
    ['a negative extra value', [...PRODUCT, 'own', 'extras', 0, 'values', 1, 'euros'], -1],
    ['negative packs', [...PRODUCT, 'own', 'packs'], -1],
    ['huge packs', [...PRODUCT, 'own', 'packs'], 1e300],
    ['an ideal of zero', [...EXPANSION, 'ideal'], 0],
    ['a negative max', [...EXPANSION, 'max'], -1],
    ['a negative own ideal', [...INFO, 'ideal'], -1],
    ['a decimal seed revision', [...EXPANSION, 'seedRevision'], 1.5],
    ['a negative seed revision', [...EXPANSION, 'seedRevision'], -1],
    ['priority zero', [...PRODUCT, 'priority'], 0],
    ['a fractional priority', [...PRODUCT, 'priority'], -1.5],
  ])('AC6 accepts %s', (_, path, value) => {
    const file = withValue(path, value);
    expect(readBackup(file)).toEqual({ ...file, discarded: { findings: 0, marks: 0 } });
  });

  it.each(['ポケモンカード ガ', '포켓몬 카드', 'x'.repeat(220)])(
    'AC5 accepts the id created for %s',
    (name) => {
      const { id } = createProduct(expansionDefinition('base').initial, 'base', [], {
        ...OWN,
        name,
      });
      const file = withValue([...EXPANSION, 'products', id], { own: { ...OWN, name } });
      expect(readBackup(file)).toMatchObject({ data: { base: { products: { [id]: {} } } } });
    },
  );

  it('AC6 keeps the default color instead of an unsafe one', () => {
    const file = withValue(['calendar', 'mine', 0, 'color'], 'url(x)');
    expect(readBackup(file)).toMatchObject({ calendar: { mine: [{ color: '#2563eb' }] } });
  });
});

const COLLECTION = { id: 'sv', gameId: 'mio', name: 'Serie', logo: 'https://img.test/sv.png' };

const grouped = (collection: object = COLLECTION) => {
  const file = backup();
  return {
    ...file,
    collections: [collection],
    expansions: file.expansions.map((expansion) => ({ ...expansion, collectionId: 'sv' })),
  };
};

describe('readBackup collections', () => {
  it('[coleccion-expansiones] AC10 keeps the collections and the assignment', () => {
    expect(readBackup(grouped())).toEqual({ ...grouped(), discarded: { findings: 0, marks: 0 } });
  });

  it('[coleccion-expansiones] AC10 accepts a name of 120 characters and no logo', () => {
    const file = grouped({ ...COLLECTION, name: 'a'.repeat(120), logo: '' });
    expect(readBackup(file)).not.toBe('invalid');
  });

  it.each([
    { logo: 'javascript:alert(1)' },
    { logo: undefined },
    { name: '' },
    { name: '   ' },
    { name: 'a'.repeat(121) },
    { id: 'constructor' },
    { gameId: '' },
  ])('[coleccion-expansiones] AC10 rejects a collection with %o', (change) => {
    expect(readBackup(grouped({ ...COLLECTION, ...change }))).toBe('invalid');
  });

  it('[coleccion-expansiones] AC10 rejects an assignment that is not an id', () => {
    expect(readBackup(withValue([...INFO, 'collectionId'], 7))).toBe('invalid');
  });
});
