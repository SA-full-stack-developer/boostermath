import { decode, encode } from '@core/storage/stored-data';
import { Finding } from '@core/data/finding/finding';
import { localDay } from '@core/utils/day';
import {
  DEFAULT_FILTER,
  LIST_FILTERS,
  PRODUCT_FILTER_SCHEMA,
  ProductFacts,
  ProductFilter,
  ProductSort,
  activeCount,
  effectiveFilter,
  extraKindsOf,
  filterOptions,
  matchesSearch,
  productFacts,
  refineRows,
} from './product-filter';

const SETTINGS = { ideal: 6, max: 8, rates: { JPY: 180 } };
const product = (change: Partial<Parameters<typeof productFacts>[0]> = {}) => ({
  name: 'Caja de Élite',
  packs: 10,
  pvp: { amount: 50, currency: 'EUR' },
  extras: [],
  language: 'ES',
  hasExtras: true,
  date: '2026-01-15',
  priority: null,
  isFavorite: false,
  isWished: false,
  isObtained: false,
  ...change,
});
const finding = (price: number, isAvailable: boolean): Finding => ({
  productId: 'p',
  shop: 'Shop',
  price,
  url: '',
  isAvailable,
  language: '',
  notes: '',
  history: [],
});
const facts = (change: Partial<ProductFacts> = {}) => ({
  ...productFacts(product(), [], SETTINGS),
  ...change,
});
const row = (name: string, change: Partial<ProductFacts> = {}) =>
  facts({ name, foldedName: name.toLowerCase(), ...change });
const refine = (
  rows: ProductFacts[],
  filter: Partial<ProductFilter> = {},
  text = '',
  language = 'es',
) =>
  refineRows(rows, (item) => item, {
    text,
    filter: { ...DEFAULT_FILTER, ...filter },
    language,
  }).map(({ name }) => name);

describe('PRODUCT_FILTER_SCHEMA', () => {
  it('AC9 offers the twelve orders, the list order first', () => {
    expect(PRODUCT_FILTER_SCHEMA.sorts).toHaveLength(12);
    expect(DEFAULT_FILTER).toStrictEqual({
      sort: PRODUCT_FILTER_SCHEMA.sorts[0],
      statuses: [],
      languages: [],
      packs: [],
      extras: [],
      verdicts: [],
      releases: [],
      pvp: {},
      perPack: {},
    });
  });
});

describe('LIST_FILTERS', () => {
  const chosen: ProductFilter = {
    sort: 'name',
    statuses: ['ideal'],
    languages: ['JP', 'XX'],
    packs: [0, 36],
    extras: ['coin'],
  };
  const stored = (change: Record<string, unknown>) => ({
    ...LIST_FILTERS.initial,
    expansion: { ...chosen, ...change },
  });

  it('AC16 starts every list without filters under its own key', () => {
    expect(LIST_FILTERS.key).toBe('boostermath.v2.list-filters');
    expect(LIST_FILTERS.version).toBe(1);
    expect(LIST_FILTERS.initial).toStrictEqual({
      expansion: DEFAULT_FILTER,
      favorite: DEFAULT_FILTER,
      wished: DEFAULT_FILTER,
      obtained: DEFAULT_FILTER,
    });
  });

  it('AC16 reads back what it writes', () => {
    const data = stored({});
    expect(decode(LIST_FILTERS, encode(LIST_FILTERS, data))).toStrictEqual({
      status: 'valid',
      value: data,
    });
  });

  it.each([
    ['an unknown order', { sort: 'cheapest' }],
    ['an unknown status', { statuses: ['sold'] }],
    ['a language that is not a text', { languages: [1] }],
    ['negative packs', { packs: [-1] }],
    ['broken packs', { packs: [1.5] }],
    ['written packs', { packs: ['1'] }],
    ['an unknown extra', { extras: ['hat'] }],
    ['a missing group', { extras: undefined }],
  ])('AC16 rejects %s', (_, change) => {
    expect(LIST_FILTERS.isValid(stored(change))).toBe(false);
  });

  it('AC16 rejects a missing list', () => {
    expect(LIST_FILTERS.isValid({ ...LIST_FILTERS.initial, wished: undefined })).toBe(false);
  });
});

describe('extraKindsOf', () => {
  const kindsOf = (description: string, name = 'Box') =>
    extraKindsOf({ name, extras: [{ description, values: [] }] });

  it.each([
    ['coin', ['Moneda', 'coin']],
    ['playmat', ['TAPETE', 'playmat', 'alfombrilla']],
    ['sleeves', ['Fundas', 'sleeves']],
    ['dice', ['dados', 'contadores', 'marcador', 'damage']],
    ['promo', ['Carta promo']],
    ['jumbo', ['jumbo', 'gigante']],
    ['figure', ['Figura']],
    ['poster', ['Póster', 'PÓSTER', 'poster']],
    ['stickers', ['Pegatinas', 'stickers']],
    ['album', ['Álbum', 'album', 'carpeta', 'binder']],
    ['box', ['lata', 'expositor', 'estuche', 'caja']],
    ['energy', ['Energías', 'energia']],
    ['deck', ['Mazo']],
  ])('AC16c recognises %s by its words', (kind, words) => {
    expect(words.map((word) => kindsOf(word))).toEqual(words.map(() => [kind]));
  });

  it('AC16c reads every description and the name, in the order of the schema', () => {
    expect(
      extraKindsOf({
        name: 'Tin with coin',
        extras: [
          { description: 'Mazo', values: [] },
          { description: 'Tapete', values: [] },
        ],
      }),
    ).toEqual(['coin', 'playmat', 'deck']);
    expect(kindsOf('', 'Deck box')).toEqual(['box', 'deck']);
  });

  it('AC16c does not take «caja» inside another word', () => {
    expect(kindsOf('encajable')).toEqual([]);
  });
});

describe('productFacts', () => {
  it('AC5 AC6 gathers what a product is searched, filtered and sorted by', () => {
    const input = product({
      extras: [{ description: 'Moneda', values: [] }],
      priority: 2,
      isFavorite: true,
      isWished: true,
    });
    expect(productFacts(input, [finding(55, true), finding(40, false)], SETTINGS)).toStrictEqual({
      name: 'Caja de Élite',
      foldedName: 'caja de elite',
      language: 'ES',
      packs: 10,
      date: '2026-01-15',
      priority: 2,
      isFavorite: true,
      isWished: true,
      isObtained: false,
      hasFindings: true,
      isAvailable: true,
      extras: ['coin', 'box'],
      perPack: 5.5,
      pvpPerPack: 5,
      pvp: 50,
      isIdeal: true,
      verdict: 'ok',
      release: 'released',
    });
  });

  it('AC5 takes the best price from the available findings, whatever their order', () => {
    const of = (findings: readonly Finding[]) =>
      productFacts(product(), findings, SETTINGS).perPack;
    expect([
      of([finding(40, false), finding(55, true)]),
      of([finding(40, false), finding(55, false)]),
    ]).toEqual([5.5, 4]);
  });

  it('AC6 tells findings apart from available findings', () => {
    const of = (findings: Finding[]) => {
      const { hasFindings, isAvailable } = productFacts(product(), findings, SETTINGS);
      return [hasFindings, isAvailable];
    };
    expect([of([]), of([finding(40, false)])]).toEqual([
      [false, false],
      [true, false],
    ]);
  });
});

describe('matchesSearch', () => {
  it.each([
    ['ÉLITE', true],
    ['  elite  ', true],
    ['', true],
    ['   ', true],
    ['sobre', false],
  ])('AC2 matches «%s»: %s', (text, isMatch) => {
    expect(matchesSearch(facts(), text)).toBe(isMatch);
  });
});

describe('filterOptions', () => {
  it('AC3 AC4 AC16c offers only what some product has, in order', () => {
    expect(
      filterOptions([
        facts({ language: 'FR', packs: 36, extras: ['coin'] }),
        facts({ language: 'JP', packs: 0, extras: [] }),
        facts({ language: 'ES', packs: 1, extras: ['playmat', 'coin'] }),
        facts({ language: 'ES', packs: 36, extras: [] }),
      ]),
    ).toStrictEqual({
      languages: ['ES', 'JP', 'FR'],
      packs: [0, 1, 36],
      extras: ['coin', 'playmat'],
      verdicts: ['ok'],
      releases: ['released'],
      pvp: { min: 50, max: 51 },
      perPack: { min: 5, max: 6 },
    });
  });

  it('AC4 orders the pack counts as numbers', () => {
    expect(filterOptions([facts({ packs: 10 }), facts({ packs: 2 })]).packs).toEqual([2, 10]);
  });

  it('AC4 AC16 offers only pack counts that can be stored', () => {
    expect(filterOptions([facts({ packs: 1.5 }), facts({ packs: 2 })]).packs).toEqual([2]);
  });

  it('offers nothing without products', () => {
    expect(filterOptions([])).toStrictEqual({
      languages: [],
      packs: [],
      extras: [],
      verdicts: [],
      releases: [],
      pvp: null,
      perPack: null,
    });
  });
});

describe('effectiveFilter and activeCount', () => {
  const stored: ProductFilter = {
    sort: 'name',
    statuses: ['favorite'],
    languages: ['JP', 'ES'],
    packs: [36, 1],
    extras: ['coin', 'deck'],
  };

  it('AC16b leaves out what the list does not offer', () => {
    const effective = effectiveFilter(stored, {
      languages: ['ES'],
      packs: [1],
      extras: [],
      verdicts: [],
      releases: [],
      pvp: null,
      perPack: null,
    });
    expect(effective).toStrictEqual({
      sort: 'name',
      statuses: ['favorite'],
      languages: ['ES'],
      packs: [1],
      extras: [],
      verdicts: [],
      releases: [],
      pvp: {},
      perPack: {},
    });
    expect(activeCount(effective)).toBe(3);
    expect(stored.languages).toEqual(['JP', 'ES']);
  });

  it('AC13 counts every active filter and not the order', () => {
    expect(activeCount({ ...DEFAULT_FILTER, ...stored })).toBe(7);
    expect(activeCount({ ...DEFAULT_FILTER, sort: 'name' })).toBe(0);
  });
});

describe('refineRows filtering', () => {
  const rows = [
    row('a', { language: 'ES', packs: 0, isFavorite: true, extras: ['coin'] }),
    row('b', { language: 'JP', packs: 1, isWished: true, extras: ['playmat'] }),
    row('c', {
      language: 'EN',
      packs: 36,
      isFavorite: true,
      isWished: true,
      extras: ['coin', 'playmat'],
    }),
  ];

  it('AC3 takes any of the chosen languages', () => {
    expect(refine(rows, { languages: ['ES', 'JP'] })).toEqual(['a', 'b']);
    expect(refine(rows, { languages: ['JP'] })).toEqual(['b']);
  });

  it('AC4 takes any of the chosen pack counts', () => {
    expect(refine(rows, { packs: [0] })).toEqual(['a']);
    expect(refine(rows, { packs: [1, 36] })).toEqual(['b', 'c']);
  });

  it('AC5 asks for every chosen status', () => {
    expect(refine(rows, { statuses: ['favorite'] })).toEqual(['a', 'c']);
    expect(refine(rows, { statuses: ['favorite', 'wished'] })).toEqual(['c']);
  });

  it.each([
    ['obtained', 'isObtained'],
    ['findings', 'hasFindings'],
    ['available', 'isAvailable'],
    ['ideal', 'isIdeal'],
  ] as const)('AC5 AC6 AC7 narrows by %s', (status, fact) => {
    const mixed = [row('no', { [fact]: false }), row('yes', { [fact]: true })];
    expect(refine(mixed, { statuses: [status] })).toEqual(['yes']);
  });

  it('AC16c asks for every chosen extra', () => {
    expect(refine(rows, { extras: ['coin', 'playmat'] })).toEqual(['c']);
  });

  it('AC8 asks for the search and every group, then sorts', () => {
    const mixed = [
      row('caja 3', { language: 'ES', packs: 9, isWished: true }),
      row('sobre', { language: 'ES', packs: 1, isWished: true }),
      row('caja 2', { language: 'JP', packs: 2, isWished: true }),
      row('caja 4', { language: 'ES', packs: 2 }),
      row('caja 1', { language: 'ES', packs: 3, isWished: true }),
    ];
    expect(
      refine(mixed, { statuses: ['wished'], languages: ['ES'], sort: 'fewerPacks' }, ' CAJA '),
    ).toEqual(['caja 1', 'caja 3']);
  });
});

describe('refineRows sorting', () => {
  it('AC9 keeps the received order for the list order', () => {
    expect(refine([row('b'), row('a'), row('c')])).toEqual(['b', 'a', 'c']);
  });

  const none = row('none', {
    perPack: null,
    pvpPerPack: null,
    pvp: null,
    packs: 0,
    date: '',
  });
  const low = {
    perPack: 1,
    pvpPerPack: 1,
    pvp: 1,
    packs: 1,
    date: '2025-01-01',
  };
  const high = {
    perPack: 2,
    pvpPerPack: 2,
    pvp: 2,
    packs: 2,
    date: '2026-01-01',
  };
  const rows = [none, row('high', high), row('low', low), row('low too', low)];
  const ascending = ['low', 'low too', 'high', 'none'];
  const descending = ['high', 'low', 'low too', 'none'];

  it.each<[ProductSort, string[]]>([
    ['bestPerPack', ascending],
    ['worstPerPack', descending],
    ['pvpPerPack', ascending],
    ['pvpLow', ascending],
    ['pvpHigh', descending],
    ['fewerPacks', ascending],
    ['morePacks', descending],
    ['oldest', ascending],
    ['newest', descending],
  ])('AC9 sorts by %s with empty values last and stable ties', (sort, expected) => {
    expect(refine(rows, { sort })).toEqual(expected);
  });

  it.each([
    ['bestPerPack', 'perPack', 1],
    ['worstPerPack', 'perPack', 2],
    ['pvpPerPack', 'pvpPerPack', 1],
    ['pvpLow', 'pvp', 1],
    ['pvpHigh', 'pvp', 2],
    ['fewerPacks', 'packs', 1],
    ['morePacks', 'packs', 2],
  ] as const)('AC9 sorts by %s using only %s', (sort, fact, first) => {
    const mixed = [row('last', { [fact]: 3 - first }), row('first', { [fact]: first })];
    expect(refine(mixed, { sort })).toEqual(['first', 'last']);
  });

  it.each(['oldest', 'newest'] as const)('AC9 puts a text that is not a day last in %s', (sort) => {
    const mixed = [row('unknown', { date: 'por confirmar 2' }), row('day', { date: '2025-01-01' })];
    expect(refine(mixed, { sort })).toEqual(['day', 'unknown']);
  });

  it.each([
    ['es', ['ana', 'Árbol', 'nube', 'ñu', 'oso']],
    ['en', ['ana', 'Árbol', 'ñu', 'nube', 'oso']],
  ])('AC9 sorts names with the alphabet of %s', (language, expected) => {
    const mixed = ['oso', 'ñu', 'Árbol', 'nube', 'ana'].map((name) => row(name));
    expect(refine(mixed, { sort: 'name' }, '', language)).toEqual(expected);
  });

  it('AC9 puts favorites by priority, then other favorites, then the rest', () => {
    const mixed = [
      row('plain'),
      row('favorite', { isFavorite: true }),
      row('second', { isFavorite: true, priority: 2 }),
      row('plain too'),
      row('first', { isFavorite: true, priority: 1 }),
      row('favorite too', { isFavorite: true }),
    ];
    expect(refine(mixed, { sort: 'priority' })).toEqual([
      'first',
      'second',
      'favorite',
      'favorite too',
      'plain',
      'plain too',
    ]);
  });

  it('returns the rows themselves and leaves the input as it was', () => {
    const input = [{ facts: row('b', { packs: 2 }) }, { facts: row('a', { packs: 1 }) }];
    const result = refineRows(input, (item) => item.facts, {
      text: '',
      filter: { ...DEFAULT_FILTER, sort: 'fewerPacks' },
      language: 'es',
    });
    expect(result).toEqual([input[1], input[0]]);
    expect(result[0]).toBe(input[1]);
    expect(input[0].facts.name).toBe('b');
  });
});

describe('price, verdict and release filters', () => {
  const rows = [
    row('cheap', { pvp: 10, perPack: 4, verdict: 'ok', release: 'released' }),
    row('dear', { pvp: 90, perPack: 9, verdict: 'ko', release: 'upcoming' }),
    row('unpriced', { pvp: null, perPack: null, verdict: null, release: null }),
  ];

  it('keeps the chosen verdicts, counting a missing price as its own choice', () => {
    expect(refine(rows, { verdicts: ['ok', 'none'] })).toEqual(['cheap', 'unpriced']);
  });

  it('keeps the chosen release states', () => {
    expect(refine(rows, { releases: ['upcoming'] })).toEqual(['dear']);
  });

  it('keeps the prices inside a range and drops the unknown ones', () => {
    expect(refine(rows, { pvp: { min: 20 } })).toEqual(['dear']);
    expect(refine(rows, { pvp: { max: 20 } })).toEqual(['cheap']);
    expect(refine(rows, { perPack: { min: 4, max: 9 } })).toEqual(['cheap', 'dear']);
  });

  it('tells a future release from a past one', () => {
    const release = (date: string) => productFacts(product({ date }), [], SETTINGS).release;
    expect(release('2000-01-01')).toBe('released');
    expect(release('2999-01-01')).toBe('upcoming');
    expect(release(localDay(new Date()))).toBe('released');
    expect(release('')).toBeNull();
  });

  it('offers the bounds of the known prices and only the choices present', () => {
    const options = filterOptions(rows);
    expect(options.pvp).toEqual({ min: 10, max: 90 });
    expect(options.verdicts).toEqual(['ok', 'ko', 'none']);
    expect(options.releases).toEqual(['released', 'upcoming']);
    expect(filterOptions([row('one', { pvp: 5.5, perPack: null })]).pvp).toEqual({
      min: 5,
      max: 6,
    });
    expect(filterOptions([row('one', { pvp: 5 })]).pvp).toEqual({ min: 5, max: 6 });
  });

  it('drops the sides of a range that do not narrow the list', () => {
    const options = filterOptions(rows);
    const chosen = { ...DEFAULT_FILTER, pvp: { min: 10, max: 50 }, perPack: { min: 5, max: 99 } };
    const effective = effectiveFilter(chosen, options);
    expect(effective.pvp).toEqual({ max: 50 });
    expect(effective.perPack).toEqual({ min: 5 });
    expect(activeCount(effective)).toBe(2);
    expect(effectiveFilter(chosen, filterOptions([rows[2]])).pvp).toEqual({});
  });

  it('reads a filter stored before these fields existed', () => {
    const { verdicts, releases, pvp, perPack, ...stored } = DEFAULT_FILTER;
    expect(effectiveFilter(stored, filterOptions(rows))).toStrictEqual(DEFAULT_FILTER);
    expect(
      refineRows(rows, (item) => item, { text: '', filter: stored, language: 'es' }),
    ).toHaveLength(3);
    expect([verdicts, releases, pvp, perPack]).toHaveLength(4);
  });
});
