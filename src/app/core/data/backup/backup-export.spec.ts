import { CatalogExpansion, readExpansion, readGames } from '@core/data/catalog/catalog';
import { RATES } from '@core/data/rates/rates';
import {
  CALENDAR,
  ExpansionData,
  LIBRARY,
  NEWS,
  expansionDefinition,
} from '@core/data/user/user-data';
import dominioDelta from '../../../../../public/data/dominio-delta.json';
import equilibrioPerfecto from '../../../../../public/data/equilibrio-perfecto.json';
import flowingFists from '../../../../../public/data/flowing-fists.json';
import fuegosFantasmales from '../../../../../public/data/fuegos-fantasmales.json';
import games from '../../../../../public/data/games.json';
import gemPack from '../../../../../public/data/gem-pack.json';
import heroesAscendentes from '../../../../../public/data/heroes-ascendentes.json';
import megaevolucion from '../../../../../public/data/megaevolucion.json';
import oscuridadAbsoluta from '../../../../../public/data/oscuridad-absoluta.json';
import caosCreciente from '../../../../../public/data/caos-creciente.json';
import aniversario from '../../../../../public/data/30-aniversario.json';
import exported from '../../../../../old/nav_backup/boostermath-kz-v17.json';
import { exportAll, exportExpansion } from './backup-export';
import { Snapshot, mergeBackup } from './backup-merge';
import { readFile } from './backup-read';

const catalog = {
  games: (readGames(games) ?? []).map(({ game }) => game),
  expansions: [
    dominioDelta,
    equilibrioPerfecto,
    flowingFists,
    fuegosFantasmales,
    gemPack,
    heroesAscendentes,
    megaevolucion,
    oscuridadAbsoluta,
    caosCreciente,
    aniversario,
  ].map((raw) => readExpansion(raw, 'pokemon') as CatalogExpansion),
};

const valid = <T>(value: T) => ({ status: 'valid' as const, value });

const empty = (): Snapshot => ({
  library: valid(LIBRARY.initial),
  calendar: valid(CALENDAR.initial),
  news: valid(NEWS.initial),
  rates: valid(RATES.initial),
  expansions: {},
});

const valueOf = <T>(slot: { status: string; value?: T }) => slot.value as T;

const imported = (text: string, current = empty()) => {
  const incoming = readFile(text, catalog);
  if (typeof incoming === 'string') throw new Error(incoming);
  return mergeBackup(current, incoming, catalog).next;
};

const migrated = () => imported(JSON.stringify(exported));

const roundTrip = (snapshot: Snapshot, rates = valueOf(snapshot.rates).edits) =>
  imported(JSON.stringify(exportAll(snapshot, rates, 5).file));

const SVG = 'data:image/svg+xml;base64,PHN2Zy8+';
const LONG = 'x'.repeat(5000);
const PRODUCT = {
  name: LONG,
  packs: 6,
  pvp: { amount: 20, currency: 'JPY' },
  extras: [{ description: LONG, values: [{ euros: 1 }] }],
  origin: LONG,
  language: 'JP',
  date: '2026-01-01',
  image: SVG,
};

const dataOf = (id: string, data: Partial<ExpansionData> = {}) => ({
  ...expansionDefinition(id).initial,
  ...data,
});

const withAdditions = () => {
  const snapshot = migrated();
  const library = valueOf(snapshot.library);
  const [{ id: editedId, products }] = catalog.expansions;
  const data = valueOf(snapshot.expansions[editedId]);
  const [{ id: productId }] = products;
  return {
    ...snapshot,
    library: valid({
      ...library,
      games: [...library.games, { id: 'mio', name: 'Mío', icon: '📦', image: SVG }],
      gameEdits: { pokemon: { name: 'Otro', icon: '', image: '' } },
      hiddenGames: ['lorcana'],
      expansions: [
        ...library.expansions,
        {
          id: 'mia',
          gameId: 'mio',
          name: LONG,
          query: 'Mía',
          series: '',
          logo: SVG,
          releases: [{ region: 'ES', date: '2026-01-01' }],
          ideal: 6,
          max: 7,
          rates: { JPY: 190 },
        },
      ],
      expansionEdits: { [catalog.expansions[0].id]: { name: 'Editada' } },
    }),
    calendar: valid({
      mine: [{ id: 'm1', date: '2026-02-01', title: LONG, color: '#ff0000' }],
      hidden: ['c1'],
    }),
    news: valid({
      mine: [{ name: LONG, url: 'https://news.test/' }],
      hidden: ['https://old.test/'],
    }),
    rates: valid({ edits: { CNY: 8 } }),
    expansions: {
      ...snapshot.expansions,
      [editedId]: valid({
        ...data,
        ideal: 5,
        max: 9,
        products: {
          ...data.products,
          [productId]: { isFavorite: true, photo: SVG, notes: LONG },
        },
      }),
      mia: valid(
        dataOf('mia', {
          findings: [
            {
              productId: 'mia/own-caja',
              shop: LONG,
              price: 10,
              url: 'https://shop.test/',
              isAvailable: true,
              language: 'ES',
              notes: LONG,
              history: [{ price: 12, at: 1 }],
            },
          ],
          products: { 'mia/own-caja': { own: PRODUCT, priority: 2, photo: SVG } },
        }),
      ),
    },
  } satisfies Snapshot;
};

describe('exportAll', () => {
  it('AC2 gets back the data migrated from the old app', () => {
    const snapshot = migrated();
    expect(Object.keys(snapshot.expansions)).toHaveLength(exported.exps.length);
    expect(roundTrip(snapshot)).toEqual(snapshot);
  });

  it('AC2 gets back photos, long texts, own data, calendar, news and rates', () => {
    const snapshot = withAdditions();
    const [{ id, products }] = catalog.expansions;
    const written = exportAll(snapshot, {}, 5).file.data[id];
    expect([written.ideal, written.max]).toEqual([5, 9]);
    expect(written.products[products[0].id]).toEqual({ isFavorite: true, photo: SVG, notes: LONG });
    expect(written.findings).toEqual(valueOf(migrated().expansions[id]).findings);
    expect(written.findings.length).toBeGreaterThan(0);
    expect(roundTrip(snapshot)).toEqual(snapshot);
  });

  it('writes the header, the rates in use and no screen state or expansion rates', () => {
    const snapshot: Snapshot = {
      ...empty(),
      library: valid({ ...LIBRARY.initial, game: 'pokemon', recentExpansions: ['base'] }),
      expansions: { base: valid(dataOf('base', { rates: { JPY: 190 } })) },
    };
    const { file, missing } = exportAll(snapshot, { JPY: 190 }, 5);
    expect(file).toEqual({
      format: 'boostermath-backup',
      version: 1,
      scope: 'all',
      exportedAt: 5,
      games: [],
      gameEdits: {},
      hiddenGames: [],
      collections: [],
      expansions: [],
      expansionEdits: {},
      data: { base: { seedRevision: 0, seedKeys: [], findings: [], products: {} } },
      calendar: CALENDAR.initial,
      news: NEWS.initial,
      rates: { JPY: 190 },
    });
    expect(Object.keys(file.data['base'])).not.toContain('rates');
    expect(missing).toEqual([]);
  });

  it('lists the keys that cannot be read and leaves them out', () => {
    const { file, missing } = exportAll(
      {
        library: { status: 'damaged' },
        calendar: { status: 'newer' },
        news: { status: 'damaged' },
        rates: { status: 'newer' },
        expansions: { base: { status: 'damaged' } },
      },
      {},
      5,
    );
    expect(missing).toEqual([
      'boostermath.v2.library',
      'boostermath.v2.calendar',
      'boostermath.v2.news',
      'boostermath.v2.rates',
      'boostermath.v2.expansion.base',
    ]);
    expect([file.games, file.data]).toEqual([[], {}]);
    expect([file.calendar, file.news]).toEqual([undefined, undefined]);
  });
});

describe('exportExpansion', () => {
  it('AC1 writes only that expansion with its own game and expansion', () => {
    const { file, missing } = exportExpansion(withAdditions(), 'mia', 5);
    expect(file.scope).toBe('expansion');
    expect(Object.keys(file.data)).toEqual(['mia']);
    expect(file.games.map(({ id }) => id)).toEqual(['mio']);
    expect(file.expansions.map(({ id }) => id)).toEqual(['mia']);
    expect([file.gameEdits, file.hiddenGames, file.expansionEdits]).toEqual([{}, [], {}]);
    expect([file.calendar, file.news, file.rates]).toEqual([undefined, undefined, undefined]);
    expect(missing).toEqual([]);
  });

  it('AC1 writes the edit of a catalog expansion and no own game', () => {
    const [{ id }] = catalog.expansions;
    const { file } = exportExpansion(withAdditions(), id, 5);
    expect(Object.keys(file.data)).toEqual([id]);
    expect(file.expansionEdits).toEqual({ [id]: { name: 'Editada' } });
    expect([file.games, file.expansions]).toEqual([[], []]);
  });

  it.each([
    ['an own', 'mia'],
    ['a catalog', catalog.expansions[0].id],
  ])('AC2 gets back the data and the definition of %s expansion', (_, id) => {
    const snapshot = withAdditions();
    const library = valueOf(snapshot.library);
    const next = imported(JSON.stringify(exportExpansion(snapshot, id, 5).file));
    const expansions = library.expansions.filter((expansion) => expansion.id === id);
    const edit = library.expansionEdits[id];
    expect(next.expansions).toEqual({ [id]: snapshot.expansions[id] });
    expect(valueOf(next.library)).toEqual({
      ...LIBRARY.initial,
      games: library.games.filter((game) => expansions.some(({ gameId }) => gameId === game.id)),
      expansions,
      expansionEdits: edit ? { [id]: edit } : {},
    });
  });

  it('writes no data for an expansion with nothing stored', () => {
    expect(exportExpansion(empty(), 'base', 5).file.data).toEqual({});
  });

  it('lists only the keys it needs', () => {
    const { missing } = exportExpansion(
      {
        ...empty(),
        library: { status: 'damaged' },
        calendar: { status: 'damaged' },
        expansions: { base: { status: 'newer' }, other: { status: 'damaged' } },
      },
      'base',
      5,
    );
    expect(missing).toEqual(['boostermath.v2.library', 'boostermath.v2.expansion.base']);
  });
});

describe('export collections', () => {
  const OWN_LOGO = { id: 'propia', gameId: 'pokemon', name: 'Propia', logo: SVG };
  const EMPTY_ONE = { id: 'vacia', gameId: 'pokemon', name: 'Vacía', logo: '' };
  const expansion = {
    id: 'mia',
    gameId: 'pokemon',
    name: 'Mía',
    query: '',
    series: '',
    logo: '',
    releases: [],
    ideal: 6,
    max: 7,
    rates: {},
    collectionId: 'propia',
  };
  const snapshot = (): Snapshot => ({
    ...empty(),
    library: valid({
      ...LIBRARY.initial,
      collections: [OWN_LOGO, EMPTY_ONE, { ...OWN_LOGO, gameId: 'otro' }],
      expansions: [expansion],
    }),
  });

  it('[coleccion-expansiones] AC10 brings collections, logos and assignments back', () => {
    const before = valueOf(snapshot().library);
    const after = valueOf(roundTrip(snapshot()).library);

    expect(after.collections).toEqual(before.collections);
    expect(after.expansions).toEqual(before.expansions);
  });

  it('[coleccion-expansiones] AC10 carries only the collection of the exported expansion', () => {
    expect(exportExpansion(snapshot(), 'mia', 5).file.collections).toEqual([OWN_LOGO]);
    expect(exportExpansion(snapshot(), 'gem-pack', 5).file.collections).toEqual([]);
  });

  const oldText = JSON.stringify({
    all: true,
    exps: [{ id: 'vieja', csv: '', game: 'pokemon', name: 'Vieja', serie: 'Antigua' }],
  });
  const collectionOf = (id: string, name: string) => ({
    id,
    gameId: 'pokemon',
    name,
    logo: '',
  });

  it('[coleccion-expansiones] AC9 turns the series of an old app file into a collection', () => {
    const library = valueOf(imported(oldText).library);

    expect(library.collections).toEqual([collectionOf('antigua', 'Antigua')]);
    expect(library.expansions).toMatchObject([{ series: '', collectionId: 'antigua' }]);
  });

  it('[coleccion-expansiones] AC10 keeps the name of a renamed collection with an old app file', () => {
    const current = imported(oldText);
    const renamed = { ...valueOf(current.library), collections: [collectionOf('antigua', 'Mías')] };
    const moved = { ...renamed, expansions: [] };
    const library = valueOf(imported(oldText, { ...current, library: valid(moved) }).library);

    expect(library.collections).toEqual([
      collectionOf('antigua', 'Mías'),
      collectionOf('antigua-2', 'Antigua'),
    ]);
    expect(library.expansions).toMatchObject([{ collectionId: 'antigua-2' }]);
  });

  it('[coleccion-expansiones] AC10 leaves a reassigned expansion where it is with an old app file', () => {
    const current = imported(oldText);
    const before = valueOf(current.library);
    const moved = {
      ...before,
      collections: [collectionOf('otra', 'Otra')],
      expansions: before.expansions.map((expansion) => ({ ...expansion, collectionId: 'otra' })),
    };
    const library = valueOf(imported(oldText, { ...current, library: valid(moved) }).library);

    expect(library.collections).toEqual([collectionOf('otra', 'Otra')]);
    expect(library.expansions).toMatchObject([{ collectionId: 'otra' }]);
  });

  const oldFileOf = (...series: [game: string, serie: string][]) =>
    JSON.stringify({
      all: true,
      exps: series.map(([game, serie], index) => ({
        id: `vieja-${index}`,
        csv: '',
        game,
        name: 'Vieja',
        serie,
      })),
    });

  it('[coleccion-expansiones] AC9 keeps the whole series of an old app file when it is too long', () => {
    const long = 'x'.repeat(130);
    const library = valueOf(imported(oldFileOf(['pokemon', long])).library);

    expect(library.collections.map(({ name }) => name)).toEqual(['x'.repeat(120)]);
    expect(library.expansions).toMatchObject([{ series: long }]);
  });

  it('[coleccion-expansiones] AC9 names each collection of an old app file after its own game', () => {
    const text = oldFileOf(['pokemon', 'Antigua'], ['magic', 'ANTIGUA']);
    const library = valueOf(imported(text).library);

    expect(library.collections).toEqual([
      collectionOf('antigua', 'Antigua'),
      { ...collectionOf('antigua', 'ANTIGUA'), gameId: 'magic' },
    ]);
  });
});
