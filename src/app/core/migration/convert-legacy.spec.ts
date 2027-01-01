import { CatalogExpansion, readExpansion } from '@core/data/catalog/catalog';
import { convertLegacy } from './convert-legacy';
import { readLegacy } from './legacy-data';
import { LEGACY_PREFIX } from './legacy-prefix';

const CSV_A = 'Box;9;50;Pin:2;Web;ES;2026-01-01;\nDéck nº1;1;10;;;ES;;\nShared;1;;;;ES;;';
const CSV_B = 'Other;1;;;;ES;;\nShared;1;;;;ES;;\nBoth;1;;;;ES;;';
const CSV_C = 'Both;1;;;;ES;;\nFar;1;;;;ES;;';
const withIds = (csv: string) =>
  csv
    .split('\n')
    .map((line) => `${line};${line.split(';')[0].toLowerCase().replace(/\W+/g, '-')}`)
    .join('\n');
const catalogExpansion = (id: string, game: string, csv: string, change = {}) =>
  readExpansion(
    {
      id,
      name: id,
      rev: 2,
      ok: 6,
      mx: 7,
      fx: { JPY: 180 },
      csv: withIds(csv),
      finds: [],
      ...change,
    },
    game,
  ) as CatalogExpansion;
const CATALOG = {
  games: [{ id: 'g' }, { id: 'h' }],
  expansions: [
    catalogExpansion('a', 'g', CSV_A, { noex: { Box: true } }),
    catalogExpansion('b', 'g', CSV_B),
    catalogExpansion('c', 'h', CSV_C),
  ],
};
const state = (change = {}) => ({
  ok: 6,
  mx: 7,
  csv: CSV_A,
  seedRev: 2,
  finds: [],
  noex: { Box: true },
  fx: { JPY: 180 },
  ...change,
});
const find = (n: string, change = {}) => ({ n, s: 'Shop', p: 5, u: 'https://s.test/1', ...change });
const texts = (data: Record<string, unknown>) =>
  new Map(Object.entries(data).map(([key, value]) => [LEGACY_PREFIX + key, JSON.stringify(value)]));
const convert = (data: Record<string, unknown>) => {
  const legacy = readLegacy(texts(data));
  if (!legacy) throw new Error('damaged');
  return convertLegacy(legacy, CATALOG);
};
const convertA = (change: object) => convert({ 's.a': state(change) });

describe('readLegacy', () => {
  it.each([
    ['cut', { 'boostermath.v1.s.a': '{"csv":"x' }],
    ['with another shape', { 'boostermath.v1.meta': '5' }],
    ['a list', { 'boostermath.v1.s.a': '[]' }],
    ['with damaged findings', { 'boostermath.v1.s.a': '{"finds":[{"n":"x"}]}' }],
    ['with damaged marks', { 'boostermath.v1.s.a': '{"fav":"x"}' }],
    ['with a damaged calendar', { 'boostermath.v1.cal': '{"mine":[5]}' }],
    ['with damaged news', { 'boostermath.v1.news': '{"mine":{}}' }],
    ['with damaged preferences', { 'boostermath.v1.ui': '"x"' }],
  ])('AC11 rejects data %s', (_, data) =>
    expect(readLegacy(new Map(Object.entries(data)))).toBeNull(),
  );

  it('takes null as nothing and ignores unknown keys', () => {
    const none = { meta: {}, ui: {}, cal: {}, news: {}, states: {} };
    expect(readLegacy(new Map())).toEqual(none);
    expect(
      readLegacy(
        new Map([
          ['boostermath.v1.meta', 'null'],
          ['boostermath.v1.s.a', 'null'],
          ['boostermath.v1.other', '{'],
        ]),
      ),
    ).toEqual(none);
  });
});

describe('convertLegacy', () => {
  it('AC6 stores nothing of a product equal to the catalog', () => {
    expect(convertA({}).expansions.get('a')).toEqual({
      seedRevision: 2,
      seedKeys: [],
      findings: [],
      products: {},
      rates: {},
    });
  });

  it('AC6 recovers thresholds and rates that differ', () => {
    expect(
      convertA({ ok: 4, mx: 5, fx: { JPY: 200, CNY: 7.5 } }).expansions.get('a'),
    ).toMatchObject({ ideal: 4, max: 5, rates: { JPY: 200 } });
  });

  it('AC6 recovers findings, marks, notes and photos', () => {
    const photo = 'data:image/png;base64,x';
    const data = convertA({
      finds: [find('Box', { a: false, l: 'EN', t: 9, o: 'note', h: [{ p: 6, t: 1 }] })],
      fav: { Box: 3 },
      wish: { Box: true },
      sealed: { Box: true },
      obs: { Box: 'mine' },
      imgs: { Box: photo },
      noex: {},
    }).expansions.get('a');
    expect(data?.products).toEqual({
      'a/box': {
        isFavorite: true,
        priority: 3,
        isWished: true,
        isObtained: true,
        notes: 'mine',
        photo,
        hasExtras: true,
      },
    });
    expect(data?.findings).toEqual([
      {
        productId: 'a/box',
        shop: 'Shop',
        price: 5,
        url: 'https://s.test/1',
        isAvailable: false,
        language: 'EN',
        notes: 'note',
        history: [{ price: 6, at: 1 }],
        updatedAt: 9,
      },
    ]);
  });

  it('AC6 takes only images as photos', () => {
    const imgs = { Box: 'javascript:x' };
    expect(convertA({ imgs }).expansions.get('a')?.products).toEqual({});
  });

  it('AC6 keeps findings of one product that look the same', () => {
    const finds = [find('Box'), find('Box', { p: 6 })];
    expect(convertA({ finds }).expansions.get('a')?.findings).toHaveLength(2);
  });

  it('AC6 stores only the edited fields', () => {
    const csv = CSV_A.replace('Box;9;50', 'Box;9;45');
    expect(
      convertA({
        csv,
        dates: { Box: '2027-01-01' },
        imgUrl: { Box: 'https://i.test/x.png' },
      }).expansions.get('a')?.products,
    ).toEqual({
      'a/box': {
        edits: {
          pvp: { amount: 45, currency: 'EUR' },
          date: '2027-01-01',
          image: 'https://i.test/x.png',
        },
      },
    });
  });

  it('AC6 recognizes a catalog product by its identifier when it was renamed', () => {
    const csv = CSV_A.replace('Box;', 'BOX!;');
    const data = convertA({ csv, fav: { 'BOX!': true } }).expansions.get('a');
    expect(data?.products).toEqual({
      'a/box': { edits: { name: 'BOX!' }, isFavorite: true, hasExtras: true },
    });
  });

  it('AC6 recovers own products with different identifiers', () => {
    const csv = `${CSV_A}\nMine;2;9;;;ES;;\nmine!;3;;;;ES;;\n¡!;1;;;;ES;;\nBox;4;;;;ES;;`;
    const data = convertA({ csv, finds: [find('mine!')], noex: { Box: true, Mine: true } });
    const { products = {}, findings } = data.expansions.get('a') ?? {};
    expect(Object.entries(products).map(([id, { own }]) => [id, own?.packs])).toEqual([
      ['a/mine', 2],
      ['a/mine-2', 3],
      ['a/product', 1],
      ['a/box-2', 4],
    ]);
    expect(products['a/mine'].hasExtras).toBe(false);
    expect(findings).toMatchObject([{ productId: 'a/mine-2' }]);
  });

  it('AC6 recovers own games and expansions, editions and visits', () => {
    const data = convert({
      meta: {
        cur: 'x',
        game: 'g-mine',
        last: { 'g-mine': 'x' },
        recent: ['x', 'a'],
        custom: [
          { id: 'x', name: 'X', game: 'g-mine', csv: 'Thing;1', rel: [['Japón', '2026-01-01']] },
          { id: 'a', name: 'Shadow' },
        ],
        games: [{ id: 'g-mine', name: 'Mine', icon: 'i', img: 'data:image/png;base64,x' }],
        gameOv: { g: { name: 'Renamed', icon: '' } },
        hiddenGames: ['h'],
        expOv: {
          a: { name: 'New', serie: 'S', logo: 'javascript:x', rel: [['EU', '2026-02-02']] },
        },
      },
    });
    expect(data.library).toEqual({
      games: [{ id: 'g-mine', name: 'Mine', icon: 'i', image: 'data:image/png;base64,x' }],
      gameEdits: { g: { name: 'Renamed', icon: '', image: '' } },
      hiddenGames: ['h'],
      collections: [],
      expansions: [
        {
          id: 'x',
          gameId: 'g-mine',
          name: 'X',
          query: 'X',
          series: '',
          logo: '',
          releases: [{ region: 'Japón', date: '2026-01-01' }],
          ideal: 6,
          max: 7.5,
          rates: expect.any(Object),
        },
      ],
      expansionEdits: {
        a: { name: 'New', series: 'S', releases: [{ region: 'EU', date: '2026-02-02' }] },
      },
      game: 'g-mine',
      expansion: 'x',
      lastExpansions: { 'g-mine': 'x' },
      recentExpansions: ['x', 'a'],
    });
    expect(data.expansions.get('x')?.products['x/thing'].own).toMatchObject({ name: 'Thing' });
  });

  it('[coleccion-expansiones] AC9 turns the series of own expansions into collections', () => {
    const custom = [
      { id: 'x', name: 'X', game: 'g', serie: 'Megaevolución' },
      { id: 'y', name: 'Y', game: 'g', serie: 'megaevolución' },
    ];
    const { library } = convert({ meta: { custom, expOv: { a: { serie: 'Kept' } } } });
    expect(library.collections).toEqual([
      { id: 'megaevolucion', gameId: 'g', name: 'Megaevolución', logo: '' },
    ]);
    expect(library.expansions.map(({ series, collectionId }) => [series, collectionId])).toEqual([
      ['', 'megaevolucion'],
      ['', 'megaevolucion'],
    ]);
    expect(library.expansionEdits).toEqual({ a: { series: 'Kept' } });
  });

  it('AC6 recovers an expansion that is nowhere else', () => {
    const data = convert({ meta: { game: 'h' }, 's.lost': { csv: 'Thing;1' } });
    expect(data.library.expansions).toMatchObject([{ id: 'lost', name: 'lost', gameId: 'h' }]);
    expect(Object.keys(data.expansions.get('lost')?.products ?? {})).toEqual(['lost/thing']);
  });

  it('AC6 recovers calendar, news and preferences', () => {
    const data = convert({
      cal: { mine: [{ id: 'm1', d: '2026-01-01', t: 'Mine', c: '#fff' }], hidden: ['s|x|y'] },
      news: {
        mine: [
          { n: 'Web', u: 'https://w.test' },
          { n: 'Bad', u: 'javascript:x' },
        ],
        hidden: ['https://h.test'],
      },
      ui: { help: false, ck: 1 },
    });
    expect(data.calendar).toEqual({
      mine: [{ id: 'm1', date: '2026-01-01', title: 'Mine', color: '#fff' }],
      hidden: ['s|x|y'],
    });
    expect(data.news).toEqual({
      mine: [{ name: 'Web', url: 'https://w.test' }],
      hidden: ['https://h.test'],
    });
    expect(data.preferences).toEqual({ isHelpOpen: false, hasSeenNotice: true });
    expect(convert({}).preferences).toEqual({ isHelpOpen: true, hasSeenNotice: false });
  });

  it('AC5 does not bring back seeds of a revision already added', () => {
    const seeded = catalogExpansion('a', 'g', CSV_A, { finds: [find('Box')] });
    const legacy = (seedRev: number) => {
      const read = readLegacy(texts({ 's.a': state({ seedRev }) }));
      return read && convertLegacy(read, { ...CATALOG, expansions: [seeded] }).expansions.get('a');
    };
    expect(legacy(2)?.seedKeys).toHaveLength(1);
    expect(legacy(1)?.seedKeys).toEqual([]);
  });

  describe('with findings without a product', () => {
    it('AC8 finds the product in the same expansion first', () => {
      const { expansions, summary } = convertA({ finds: [find('deck Nº1!')] });
      expect(expansions.get('a')?.findings).toMatchObject([{ productId: 'a/d-ck-n-1' }]);
      expect(summary.findings).toEqual({ joined: 1, discarded: 0 });
    });

    it('AC8 finds the product in any other expansion', () => {
      const { expansions } = convertA({ finds: [find('FAR')] });
      expect(expansions.get('a')?.findings).toEqual([]);
      expect(expansions.get('c')?.findings).toMatchObject([{ productId: 'c/far' }]);
    });

    it('AC8 finds the product among the own ones', () => {
      const { expansions } = convert({
        meta: { custom: [{ id: 'x', name: 'X', csv: 'Thing;1' }] },
        's.a': state({ finds: [find('Thing')] }),
      });
      expect(expansions.get('x')?.findings).toMatchObject([{ productId: 'x/thing' }]);
    });

    it('AC8 does not repeat a finding that is already there', () => {
      const { expansions, summary } = convert({
        's.a': state({
          finds: [find('Other', { p: 9 }), find('Other', { u: 'https://s.test/2' })],
        }),
        's.b': state({ csv: CSV_B, finds: [find('Other')] }),
      });
      expect(expansions.get('b')?.findings.map(({ price, url }) => [price, url])).toEqual([
        [5, 'https://s.test/1'],
        [5, 'https://s.test/2'],
      ]);
      expect(summary.findings).toEqual({ joined: 2, discarded: 0 });
    });

    it('AC8 joins marks without changing what the product has', () => {
      const { expansions, summary } = convert({
        's.a': state({
          wish: { Other: true },
          obs: { Other: 'theirs' },
          dates: { Other: '2020-01-01', Box: '2026-01-01' },
          imgs: { Other: 'data:image/png;base64,theirs' },
        }),
        's.b': state({
          csv: CSV_B,
          noex: {},
          obs: { Other: 'kept' },
          dates: { Other: '2026-05-05' },
        }),
      });
      expect(expansions.get('b')?.products).toEqual({
        'b/other': {
          isWished: true,
          notes: 'kept',
          photo: 'data:image/png;base64,theirs',
          edits: { date: '2026-05-05' },
        },
      });
      expect(summary.marks).toEqual({ joined: 4, discarded: 0 });
    });

    it('AC8 prefers the same game, and keeps hidden what it cannot decide', () => {
      const ofB = convert({
        's.a': state({ finds: [find('Both')] }),
      });
      expect(ofB.expansions.get('b')?.findings).toMatchObject([{ productId: 'b/both' }]);
      const unsure = convert({
        's.c': state({ csv: CSV_C, noex: {}, finds: [find('Shared')], fav: { Shared: true } }),
      });
      expect(unsure.expansions.get('c')).toMatchObject({
        findings: [{ productId: 'c/shared' }],
        products: { 'c/shared': { isFavorite: true } },
      });
      expect(unsure.summary.findings).toEqual({ joined: 0, discarded: 0 });
    });

    it('AC9 leaves out what matches nothing', () => {
      const { expansions, summary } = convertA({
        finds: [find('Nothing'), find('¡!')],
        fav: { Nothing: true, Box: true },
      });
      expect(expansions.get('a')?.findings).toEqual([]);
      expect(expansions.get('a')?.products).toEqual({ 'a/box': { isFavorite: true } });
      expect(summary).toEqual({
        findings: { joined: 0, discarded: 2 },
        marks: { joined: 0, discarded: 1 },
      });
    });
  });
});

describe('convertLegacy with big old data', () => {
  const SIZE = 20000;
  const many = <T>(make: (index: number) => T, size = SIZE) =>
    Array.from({ length: size }, (_, index) => make(index));

  it('numbers many lines with the same name', () => {
    const csv = many(() => 'Dup;1;;;;ES;;').join('\n');
    const { expansions } = convertA({ csv, noex: {} });
    const ids = Object.keys(expansions.get('a')?.products ?? {});
    expect(ids).toHaveLength(SIZE);
    expect([ids[0], ids[1], ids.at(-1)]).toEqual(['a/dup', 'a/dup-2', `a/dup-${SIZE}`]);
  });

  it('matches many orphan names against many names', () => {
    const csv = many((index) => `Item ${index};1;;;;ES;;`, SIZE / 4).join('\n');
    const finds = many((index) => find(`Lost ${index}`), SIZE / 4);
    const { summary } = convert({ 's.a': state({ csv, finds }) });
    expect(summary.findings).toEqual({ joined: 0, discarded: SIZE / 4 });
  });

  it('joins many orphan findings of one expansion', () => {
    const finds = many((index) => find('Box', { u: `https://s.test/${index}` }));
    const result = convert({ 's.b': state({ csv: CSV_B, finds: [...finds, ...finds] }) });
    expect(result.expansions.get('a')?.findings).toHaveLength(SIZE);
    expect(result.summary.findings).toEqual({ joined: 2 * SIZE, discarded: 0 });
  });
});
