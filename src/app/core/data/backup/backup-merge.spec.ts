import { CALENDAR, LIBRARY, NEWS, expansionDefinition } from '@core/data/user/user-data';
import { ExpansionData, Library } from '@core/data/user/user-data';
import { RATES } from '@core/data/rates/rates';
import { catalogOf, expansionOf } from '../../../testing/catalog-fixture';
import { Incoming } from './backup-format';
import { Snapshot, mergeBackup } from './backup-merge';

const CATALOG = catalogOf([expansionOf('Box;6;20;;;EN;;;box\nTin;2;10;;;EN;;;tin')]);
const PHOTO = 'data:image/png;base64,AA==';
const OWN = {
  name: 'Caja',
  packs: 6,
  pvp: null,
  extras: [],
  origin: '',
  language: 'JP',
  date: '',
  image: 'https://img.test/a.png',
};
const OFFER = {
  productId: 'base/box',
  shop: 'Tienda',
  price: 10,
  url: '',
  isAvailable: true,
  language: 'ES',
  notes: '',
  history: [{ price: 12, at: 1 }],
};
const INFO = {
  id: 'mia',
  gameId: 'mio',
  name: 'Mía',
  query: 'Mía',
  series: '',
  logo: '',
  releases: [],
  ideal: 6,
  max: 7,
  rates: {},
};

const valid = <T>(value: T) => ({ status: 'valid' as const, value });

const dataOf = (data: Partial<ExpansionData> = {}) => ({
  ...expansionDefinition('base').initial,
  ...data,
});

const libraryOf = (library: Partial<Library> = {}) => ({ ...LIBRARY.initial, ...library });

const snapshot = (expansions: Record<string, ExpansionData> = {}): Snapshot => ({
  library: valid(LIBRARY.initial),
  calendar: valid(CALENDAR.initial),
  news: valid(NEWS.initial),
  rates: valid(RATES.initial),
  expansions: Object.fromEntries(Object.entries(expansions).map(([id, data]) => [id, valid(data)])),
});

const fileData = (data: Partial<ExpansionData> = {}) => {
  const { seedRevision, seedKeys, findings, products, ideal, max } = dataOf(data);
  return { seedRevision, seedKeys, findings, products, ideal, max };
};

const incoming = (file: Partial<Incoming> = {}): Incoming => ({
  format: 'boostermath-backup',
  version: 1,
  scope: 'all',
  exportedAt: 1,
  games: [],
  gameEdits: {},
  hiddenGames: [],
  expansions: [],
  expansionEdits: {},
  data: {},
  discarded: { findings: 0, marks: 0 },
  ...file,
});

const baseFile = (data: Partial<ExpansionData>) => incoming({ data: { base: fileData(data) } });

const merge = (current: Snapshot, file: Incoming) => mergeBackup(current, file, CATALOG);

const valueOf = <T>(slot: { status: string; value?: T }) => slot.value as T;

const baseOf = (current: Snapshot, file: Incoming) =>
  valueOf<ExpansionData>(merge(current, file).next.expansions['base']);

describe('mergeBackup findings', () => {
  it('keeps the local offer and adds the ones with another product, shop, price or link', () => {
    const current = snapshot({ base: dataOf({ findings: [OFFER] }) });
    const others = [
      { ...OFFER, price: 9 },
      { ...OFFER, shop: 'Otra' },
      { ...OFFER, url: 'https://shop.test/' },
      { ...OFFER, productId: 'base/tin' },
    ];
    const file = baseFile({
      findings: [{ ...OFFER, language: 'JP', isAvailable: false, history: [] }, ...others],
    });

    expect(baseOf(current, file).findings).toEqual([OFFER, ...others]);
    expect(merge(current, file).summary.addedFindings).toBe(4);
  });

  it('keeps every offer of the file that the browser does not have', () => {
    const findings = [OFFER, { ...OFFER, language: 'JP' }];

    expect(baseOf(snapshot(), baseFile({ findings })).findings).toEqual(findings);
  });

  it('joins the seeds and keeps the local rates', () => {
    const current = snapshot({
      base: dataOf({ seedRevision: 2, seedKeys: ['a', 'b'], rates: { JPY: 170 } }),
    });
    const data = baseOf(current, baseFile({ seedRevision: 1, seedKeys: ['b', 'c'] }));

    expect(data).toMatchObject({ seedRevision: 2, seedKeys: ['a', 'b', 'c'] });
    expect(data.rates).toEqual({ JPY: 170 });
  });
});

describe('mergeBackup catalog products and settings', () => {
  it('adds the marks, never unmarks and lets the file win where it brings a value', () => {
    const current = snapshot({
      base: dataOf({
        products: {
          'base/box': { isFavorite: true, priority: 1, notes: 'local', photo: PHOTO },
          'base/tin': { isObtained: true, priority: 2, notes: 'local' },
        },
      }),
    });
    const file = baseFile({
      products: {
        'base/box': { isFavorite: false, isWished: true, priority: 3 },
        'base/tin': { notes: 'archivo' },
      },
    });

    expect(baseOf(current, file).products).toEqual({
      'base/box': { isFavorite: true, isWished: true, priority: 3, notes: 'local', photo: PHOTO },
      'base/tin': { isObtained: true, priority: 2, notes: 'archivo' },
    });
  });

  it('replaces limits, edits and extras as a block and keeps the local image link', () => {
    const current = snapshot({
      base: dataOf({
        ideal: 4,
        max: 5,
        products: {
          'base/box': { edits: { packs: 9, image: OWN.image }, hasExtras: false },
          'base/tin': { edits: { packs: 3 }, isWished: true },
          'base/gone': { hasExtras: false },
        },
      }),
      other: dataOf({ ideal: 3 }),
    });
    const file = baseFile({ max: 8, products: { 'base/box': { edits: { date: '2026-01-01' } } } });
    const { next, summary } = merge(current, file);
    const data = valueOf<ExpansionData>(next.expansions['base']);

    expect([data.ideal, data.max]).toEqual([undefined, 8]);
    expect(data.products).toEqual({
      'base/box': { edits: { date: '2026-01-01', image: OWN.image } },
      'base/tin': { isWished: true },
    });
    expect(next.expansions['other']).toBe(current.expansions['other']);
    expect(summary).toMatchObject({ merged: ['Base'], overwritten: ['Base'], added: [] });
  });

  it.each<[string, Partial<ExpansionData>, Partial<ExpansionData>]>([
    ['limits', { ideal: 4 }, { ideal: 5 }],
    [
      'extras',
      { products: { 'base/box': { hasExtras: false } } },
      { products: { 'base/box': { isWished: true } } },
    ],
    [
      'own product',
      { products: { 'base/own-caja': { own: OWN } } },
      { products: { 'base/own-caja': { own: { ...OWN, packs: 12 } } } },
    ],
    [
      'product edits',
      { products: { 'base/box': { edits: { packs: 9 } } } },
      { products: { 'base/box': { isWished: true } } },
    ],
  ])('warns that the %s of an expansion are replaced', (_, local, file) => {
    const current = snapshot({ base: dataOf(local) });

    expect(merge(current, baseFile(file)).summary.overwritten).toEqual(['Base']);
    expect(merge(current, baseFile(local)).summary.overwritten).toEqual([]);
  });

  it('only adds to an expansion that the file does not carry', () => {
    const current: Snapshot = {
      ...snapshot({
        base: dataOf({
          ideal: 4,
          max: 5,
          products: {
            'base/box': { hasExtras: true, edits: { packs: 9 }, notes: 'local' },
            'base/tin': { hasExtras: false, edits: { packs: 3 } },
          },
        }),
      }),
      library: valid(libraryOf({ expansionEdits: { base: { name: 'Mi base' } } })),
    };
    const box = {
      hasExtras: false,
      isWished: true,
      notes: 'archivo',
      edits: { packs: 1, date: '2026-01-01' },
    };
    const file = incoming({
      marksOnly: ['base'],
      data: { base: fileData({ findings: [OFFER], products: { 'base/box': box } }) },
    });
    const { next, summary } = merge(current, file);

    expect(next.expansions['base']).toEqual(
      valid(
        dataOf({
          ideal: 4,
          max: 5,
          findings: [OFFER],
          products: {
            'base/box': {
              hasExtras: true,
              isWished: true,
              notes: 'archivo',
              edits: { packs: 9, date: '2026-01-01' },
            },
            'base/tin': { hasExtras: false, edits: { packs: 3 } },
          },
        }),
      ),
    );
    expect(next.library).toBe(current.library);
    expect(summary).toMatchObject({ merged: ['Mi base'], overwritten: ['Mi base'] });
  });

  it('reads an id like an inherited member as one that is not stored', () => {
    const products = { valueOf: { isWished: true }, toString: { own: OWN } };
    const file = incoming({
      expansions: [{ ...INFO, id: 'toString' }],
      data: { toString: fileData({ products }) },
    });
    const { next, summary } = merge(snapshot(), file);

    expect(next.expansions['toString']).toEqual(valid(dataOf({ products })));
    expect(summary).toMatchObject({
      added: ['Mía'],
      merged: [],
      overwritten: [],
      replacedExpansions: [],
    });
  });

  it('takes the image link of the file when it brings one', () => {
    const product = (image: string) => ({ products: { 'base/box': { edits: { image } } } });
    const current = snapshot({ base: dataOf(product(OWN.image)) });

    expect(baseOf(current, baseFile(product('https://img.test/b.png'))).products).toEqual(
      product('https://img.test/b.png').products,
    );
  });

  it('keeps the uploaded photo when the file only brings an image link', () => {
    const current = snapshot({ base: dataOf({ products: { 'base/box': { photo: PHOTO } } }) });
    const file = baseFile({ products: { 'base/box': { edits: { image: OWN.image } } } });

    expect(baseOf(current, file).products['base/box']).toEqual({
      photo: PHOTO,
      edits: { image: OWN.image },
    });
  });

  it.each([{ notes: 'otra' }, { photo: 'data:image/png;base64,BB==' }, { priority: 3 }])(
    'reports as overwritten the expansion whose value is replaced by %o',
    (value) => {
      const products = { 'base/box': { notes: 'nota', photo: PHOTO, priority: 1 } };
      const current = snapshot({ base: dataOf({ products }) });
      const overwritten = (file: Incoming) => merge(current, file).summary.overwritten;

      expect(overwritten(baseFile({ products: { 'base/box': value } }))).toEqual(['Base']);
      expect(overwritten(baseFile({ products }))).toEqual([]);
    },
  );

  it('does not report as overwritten an expansion that only gains data', () => {
    const current = snapshot({ base: dataOf({ findings: [OFFER] }) });

    expect(merge(current, baseFile({ ideal: 5 })).summary.overwritten).toEqual([]);
  });
});

describe('mergeBackup own products', () => {
  const local = (products: ExpansionData['products']) => snapshot({ base: dataOf({ products }) });

  it('AC4c takes the own fields of the file and keeps everything else of the local product', () => {
    const current = local({
      'base/own-caja': { own: OWN, isWished: true, priority: 2, notes: 'n', photo: PHOTO },
      'base/own-local': { own: { ...OWN, name: 'Local' }, hasExtras: false },
    });
    const file = baseFile({
      products: { 'base/own-caja': { own: { ...OWN, packs: 12, image: '' } } },
    });

    expect(baseOf(current, file).products).toEqual({
      'base/own-caja': {
        own: { ...OWN, packs: 12 },
        isWished: true,
        priority: 2,
        notes: 'n',
        photo: PHOTO,
      },
      'base/own-local': { own: { ...OWN, name: 'Local' }, hasExtras: false },
    });
  });

  it('matches by name under the local id and moves the findings of the file', () => {
    const current = local({ 'base/own-caja': { own: OWN, isFavorite: true } });
    const file = baseFile({
      products: { 'base/own-otra': { own: { ...OWN, name: ' CAJA ' } } },
      findings: [{ ...OFFER, productId: 'base/own-otra' }],
    });
    const data = baseOf(current, file);

    expect(Object.keys(data.products)).toEqual(['base/own-caja']);
    expect(data.products['base/own-caja']).toMatchObject({ isFavorite: true });
    expect(data.findings).toEqual([{ ...OFFER, productId: 'base/own-caja' }]);
  });

  it('does not match by name a local product that the file brings by id', () => {
    const products = { 'base/own-otra': { own: OWN }, 'base/own-caja': { own: OWN } };
    const data = baseOf(local({ 'base/own-caja': { own: OWN } }), baseFile({ products }));

    expect(data.products).toEqual(products);
  });

  it('matches one local product with only one of two homonyms of the file', () => {
    const current = local({ 'base/own-caja': { own: OWN, isWished: true } });
    const products = { 'base/own-a': { own: OWN }, 'base/own-b': { own: { ...OWN, packs: 12 } } };

    expect(baseOf(current, baseFile({ products })).products).toEqual({
      'base/own-caja': { own: OWN, isWished: true },
      'base/own-b': products['base/own-b'],
    });
  });

  it('gives a new id to an own product that collides with a catalog one', () => {
    const file = baseFile({
      products: { 'base/box': { own: OWN, isWished: true } },
      findings: [OFFER],
    });
    const data = baseOf(snapshot(), file);

    expect(data.products).toEqual({ 'base/own-caja': { own: OWN, isWished: true } });
    expect(data.findings).toEqual([{ ...OFFER, productId: 'base/own-caja' }]);
  });

  it('keeps apart the products of the file that share a name', () => {
    const products = { 'base/own-caja': { own: OWN }, 'base/own-caja-2': { own: OWN } };

    expect(baseOf(snapshot(), baseFile({ products })).products).toEqual(products);
  });
});

describe('mergeBackup with a big file', () => {
  const SIZE = 20000;
  const many = <T>(make: (index: number) => [string, T]) =>
    Object.fromEntries(Array.from({ length: SIZE }, (_, index) => make(index)));
  const ownNamed = (prefix: string) =>
    many((index) => [`base/${prefix}${index}`, { own: { ...OWN, name: `N${index}` } }]);

  it('merges many products matched by name', () => {
    const local = ownNamed('l');
    const current = snapshot({ base: dataOf({ products: local }) });
    const data = baseOf(current, baseFile({ products: ownNamed('f') }));

    expect(Object.keys(data.products)).toEqual(Object.keys(local));
  });

  it('merges many expansions', () => {
    const expansions = Array.from({ length: SIZE }, (_, index) => ({ ...INFO, id: `e${index}` }));
    const current: Snapshot = { ...snapshot(), library: valid(libraryOf({ expansions })) };
    const data = many((index) => [`e${index}`, fileData()]);

    expect(merge(current, incoming({ expansions, data })).summary.merged).toHaveLength(SIZE);
  });
});

describe('mergeBackup library and lists', () => {
  const game = { id: 'mio', name: 'Local', icon: '', image: '' };
  const current: Snapshot = {
    ...snapshot(),
    library: valid(
      libraryOf({
        games: [game],
        hiddenGames: ['a'],
        expansions: [INFO],
        expansionEdits: { base: { name: 'Mi base' }, other: { name: 'Otra' } },
        expansion: 'mia',
      }),
    ),
    calendar: valid({ mine: [{ id: '1', date: '', title: 'L', color: '' }], hidden: ['x'] }),
    news: valid({ mine: [{ name: 'L', url: 'https://l.test/' }], hidden: [] }),
    rates: valid({ edits: { JPY: 170, KRW: 1400 } }),
  };
  const file = incoming({
    games: [
      { ...game, name: 'Archivo' },
      { ...game, id: 'nuevo' },
    ],
    gameEdits: { pokemon: { name: 'P', icon: '', image: '' } },
    hiddenGames: ['a', 'b'],
    expansions: [
      { ...INFO, name: 'Mía 2' },
      { ...INFO, id: 'nueva', name: 'Nueva' },
    ],
    data: { base: fileData(), nueva: fileData() },
    calendar: {
      mine: [
        { id: '1', date: '', title: 'F', color: '' },
        { id: '2', date: '', title: 'G', color: '' },
      ],
      hidden: ['x', 'y'],
    },
    news: { mine: [{ name: 'F', url: 'https://l.test/' }], hidden: ['h'] },
    rates: { JPY: 180 },
  });

  it('creates the missing games and expansions and leaves the existing ones as in the file', () => {
    const { next, summary } = merge(current, file);

    expect(next.library).toEqual(
      valid(
        libraryOf({
          games: file.games,
          gameEdits: file.gameEdits,
          hiddenGames: ['a', 'b'],
          expansions: file.expansions,
          expansionEdits: { other: { name: 'Otra' } },
          expansion: 'mia',
        }),
      ),
    );
    expect(summary).toMatchObject({
      added: ['Nueva'],
      merged: ['Base', 'Mía 2'],
      overwritten: ['Base', 'Mía 2'],
    });
  });

  it('AC4d adds calendar and news entries and replaces only the currencies of the file', () => {
    const { next, summary } = merge(current, file);

    expect(next.calendar).toEqual(valid(file.calendar));
    expect(next.news).toEqual(valid(file.news));
    expect(next.rates).toEqual(valid({ edits: { JPY: 180, KRW: 1400 } }));
    expect(summary).toMatchObject({ hasCalendar: true, hasNews: true, currencies: ['JPY'] });
  });

  it('AC4b adds nothing the second time and returns the same references', () => {
    const rich = incoming({
      ...file,
      data: {
        base: fileData({
          ideal: 5,
          findings: [OFFER, { ...OFFER, productId: 'base/own-otra' }],
          products: {
            'base/box': { own: OWN, isWished: true },
            'base/own-otra': { own: { ...OWN, name: 'Otra' }, hasExtras: false },
          },
        }),
      },
    });
    const first = merge(current, rich).next;
    const second = merge(first, rich);

    expect(second.next).toEqual(first);
    expect(second.next.library).toBe(first.library);
    expect(second.next.calendar).toBe(first.calendar);
    expect(second.next.news).toBe(first.news);
    expect(second.next.rates).toBe(first.rates);
    expect(second.next.expansions['base']).toBe(first.expansions['base']);
    expect(second.summary).toMatchObject({ addedFindings: 0, added: [], overwritten: [] });
  });

  it('does not touch its arguments nor the keys the file does not mention', () => {
    const before = structuredClone([current, file]);
    const { next } = merge(current, incoming({ calendar: { mine: [], hidden: [] } }));

    merge(current, file);

    expect([current, file]).toEqual(before);
    expect(next.library).toBe(current.library);
    expect(next.calendar).toBe(current.calendar);
    expect(next.news).toBe(current.news);
    expect(next.rates).toBe(current.rates);
    expect(next.expansions).toEqual({});
  });
});

describe('mergeBackup blocked keys', () => {
  const damaged = { status: 'damaged' as const };
  const newer = { status: 'newer' as const };
  const blocked: Snapshot = {
    library: damaged,
    calendar: newer,
    news: damaged,
    rates: newer,
    expansions: { base: newer },
  };

  it('replaces the mentioned ones with the file over the initial value and lists them', () => {
    const file = incoming({
      hiddenGames: ['a'],
      data: { base: fileData({ ideal: 5 }) },
      rates: { JPY: 180 },
      discarded: { findings: 2, marks: 1 },
    });
    const { next, summary } = merge(blocked, file);

    expect(next.library).toEqual(valid(libraryOf({ hiddenGames: ['a'] })));
    expect(next.rates).toEqual(valid({ edits: { JPY: 180 } }));
    expect(next.expansions['base']).toEqual(valid(dataOf({ ideal: 5 })));
    expect(next.calendar).toBe(blocked.calendar);
    expect(next.news).toBe(blocked.news);
    expect(summary).toMatchObject({
      replacedExpansions: ['Base'],
      replacedLists: ['library', 'rates'],
      merged: [],
      overwritten: [],
      discarded: { findings: 2, marks: 1 },
    });
  });

  it('keeps a blocked expansion when its entry in the file is empty', () => {
    const { next, summary } = merge(blocked, baseFile({}));

    expect(next.expansions['base']).toBe(blocked.expansions['base']);
    expect(summary).toMatchObject({ replacedExpansions: [], merged: [], added: [] });
  });

  it('keeps the blocked lists when the file brings them empty', () => {
    const empty = { mine: [], hidden: [] };
    const { next, summary } = merge(blocked, incoming({ calendar: empty, news: empty }));

    expect(next.calendar).toBe(blocked.calendar);
    expect(next.news).toBe(blocked.news);
    expect(summary).toMatchObject({ replacedLists: [], hasCalendar: false, hasNews: false });
  });
});

describe('mergeBackup collections', () => {
  const LOGO = 'https://img.test/logo.png';
  const collection = (id: string, name: string, logo = '') => ({ id, gameId: 'mio', name, logo });
  const holding = (library: Partial<Library>): Snapshot => ({
    ...snapshot(),
    library: valid(libraryOf(library)),
  });
  const libraryAfter = (current: Snapshot, file: Incoming) =>
    valueOf<Library>(merge(current, file).next.library);

  it('[coleccion-expansiones] AC10 takes the collection of the file with the same id', () => {
    const current = holding({ collections: [collection('a', 'Antes')] });
    const file = incoming({ collections: [collection('a', 'Después', LOGO)] });

    expect(libraryAfter(current, file).collections).toEqual([collection('a', 'Después', LOGO)]);
  });

  it('[coleccion-expansiones] AC10 keeps the local logo when the file brings none', () => {
    const current = holding({ collections: [collection('a', 'Serie', LOGO)] });
    const file = incoming({ collections: [collection('a', 'Serie')] });

    expect(libraryAfter(current, file).collections).toEqual([collection('a', 'Serie', LOGO)]);
  });

  it('[coleccion-expansiones] AC10 moves the expansion to the collection of the file', () => {
    const current = holding({
      collections: [collection('a', 'Una')],
      expansions: [{ ...INFO, collectionId: 'a' }],
    });
    const file = incoming({
      collections: [collection('b', 'Otra')],
      expansions: [{ ...INFO, collectionId: 'b' }],
    });

    expect(libraryAfter(current, file).expansions).toEqual([{ ...INFO, collectionId: 'b' }]);
  });

  it('[coleccion-expansiones] AC10 gives the file logo to the local one with the same name', () => {
    const current = holding({ collections: [collection('local', 'Serie')] });
    const file = incoming({ collections: [collection('otra', ' SERIE ', LOGO)] });
    const library = libraryAfter(current, file);

    expect(library.collections).toEqual([collection('local', 'Serie', LOGO)]);
    expect(libraryAfter(holding(library), file).collections).toEqual(library.collections);
  });

  it('[coleccion-expansiones] AC10 keeps the local logo of the one with the same name', () => {
    const current = holding({ collections: [collection('local', 'Serie', LOGO)] });
    const file = incoming({
      collections: [collection('otra', 'Serie', 'https://img.test/otro.png')],
    });

    expect(libraryAfter(current, file).collections).toEqual([collection('local', 'Serie', LOGO)]);
  });

  it('[coleccion-expansiones] AC10 uses the local one with the same name and another id', () => {
    const current = holding({ collections: [collection('local', 'Serie', LOGO)] });
    const file = incoming({
      collections: [collection('otra', ' SERIE ')],
      expansions: [{ ...INFO, collectionId: 'otra' }],
    });
    const library = libraryAfter(current, file);

    expect(library.collections).toEqual([collection('local', 'Serie', LOGO)]);
    expect(library.expansions).toEqual([{ ...INFO, collectionId: 'local' }]);
  });

  it('[coleccion-expansiones] AC10 does not match by name a local one whose id is in the file', () => {
    const current = holding({ collections: [collection('a', 'Serie')] });
    const file = incoming({
      collections: [collection('a', 'Renombrada'), collection('b', 'Serie')],
      expansions: [{ ...INFO, collectionId: 'b' }],
    });
    const library = libraryAfter(current, file);

    expect(library.collections).toEqual([collection('a', 'Renombrada'), collection('b', 'Serie')]);
    expect(library.expansions).toEqual([{ ...INFO, collectionId: 'b' }]);
  });

  it('[coleccion-expansiones] AC10 does not match a collection of another game', () => {
    const local = { ...collection('a', 'Serie'), gameId: 'otro' };
    const file = incoming({ collections: [collection('a', 'Serie')] });

    expect(libraryAfter(holding({ collections: [local] }), file).collections).toEqual([
      local,
      collection('a', 'Serie'),
    ]);
  });

  it('[coleccion-expansiones] AC10 does not duplicate on a second import', () => {
    const current = holding({ collections: [collection('local', 'Serie')] });
    const file = incoming({
      collections: [collection('otra', 'Serie'), collection('nueva', 'Nueva')],
      expansions: [{ ...INFO, collectionId: 'otra' }],
    });
    const once = merge(current, file).next;

    expect(merge(once, file).next.library).toBe(once.library);
  });

  it.each([{ collections: [] }, {}])(
    '[coleccion-expansiones] AC10 keeps the local assignment when the file brings none in %o',
    (format) => {
      const current = holding({
        collections: [collection('a', 'Mía')],
        expansions: [{ ...INFO, collectionId: 'a' }],
      });
      const file = incoming({ ...format, expansions: [{ ...INFO, series: 'Vieja' }] });
      const library = libraryAfter(current, file);

      expect(library.collections).toEqual([collection('a', 'Mía')]);
      expect(library.expansions).toEqual([{ ...INFO, series: 'Vieja', collectionId: 'a' }]);
    },
  );

  it('[coleccion-expansiones] AC10 drops the local assignment when the game changes', () => {
    const current = holding({ expansions: [{ ...INFO, collectionId: 'a' }] });
    const file = incoming({ expansions: [{ ...INFO, gameId: 'otro' }] });

    expect(libraryAfter(current, file).expansions).toEqual([{ ...INFO, gameId: 'otro' }]);
  });

  it('[coleccion-expansiones] AC9 converts the series of an older file against the local ones', () => {
    const current = holding({ collections: [collection('serie', 'Renombrada', LOGO)] });
    const file = incoming({ expansions: [{ ...INFO, series: 'Serie' }] });
    const library = libraryAfter(current, file);

    expect(library.collections).toEqual([
      collection('serie', 'Renombrada', LOGO),
      collection('serie-2', 'Serie'),
    ]);
    expect(library.expansions).toEqual([{ ...INFO, collectionId: 'serie-2' }]);
  });

  it('[coleccion-expansiones] AC10 counts a file with only collections as library content', () => {
    const current: Snapshot = { ...snapshot(), library: { status: 'damaged' } };
    const file = incoming({ collections: [collection('a', 'Serie')] });
    const { next, summary } = merge(current, file);

    expect(valueOf<Library>(next.library).collections).toEqual([collection('a', 'Serie')]);
    expect(summary.replacedLists).toEqual(['library']);
  });

  it('[coleccion-expansiones] AC10 leaves the library alone with an older file without library content', () => {
    const current: Snapshot = { ...snapshot(), library: { status: 'damaged' } };

    expect(merge(current, incoming({ rates: { JPY: 180 } })).next.library).toBe(current.library);
  });
});
