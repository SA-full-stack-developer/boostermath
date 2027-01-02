import { CatalogExpansion, ExpansionInfo } from '@core/data/catalog/catalog';
import { viewExpansions, viewGames } from './library-view';
import { LIBRARY, Library } from '@core/data/user/user-data';

const game = (id: string) => ({ id, name: id.toUpperCase(), icon: '', image: '' });
const info = (id: string, gameId: string, date = ''): ExpansionInfo => ({
  id,
  gameId,
  name: id.toUpperCase(),
  query: id,
  series: '',
  logo: '',
  releases: date ? [{ region: 'Europa', date }] : [],
  ideal: 6,
  max: 7.5,
  rates: {},
});
const expansion = (id: string, gameId: string, date = ''): CatalogExpansion => ({
  ...info(id, gameId, date),
  revision: 1,
  ratesNote: '',
  products: [],
  findings: [],
});
const CATALOG = {
  games: [game('g'), game('h')],
  collections: [{ id: 'c', gameId: 'g', name: 'C', logo: '' }],
  expansions: [expansion('old', 'g', '2025-01-01'), expansion('new', 'g', '2026-01-01')],
};
const view = (change: Partial<Library> = {}, catalog = CATALOG) =>
  viewGames(catalog, { ...LIBRARY.initial, ...change });
const ids = (games: ReturnType<typeof viewGames>) =>
  games.map(({ id, expansions }) => [id, ...expansions.map((item) => item.id)]);

describe('viewGames', () => {
  it('AC1 puts the newest expansions first', () => {
    expect(ids(view())).toEqual([['g', 'new', 'old'], ['h']]);
  });

  it('gives each game its collections of the catalog, also the empty ones', () => {
    expect(view().map(({ collections }) => collections)).toEqual([
      [{ id: 'c', gameId: 'g', name: 'C', logo: '', isOwn: false }],
      [],
    ]);
  });

  it('leaves the expansions without a date at the end', () => {
    const expansions = [
      expansion('none', 'g'),
      expansion('odd', 'g', 'soon'),
      ...CATALOG.expansions,
    ];
    expect(ids(view({}, { ...CATALOG, expansions }))[0]).toEqual([
      'g',
      'new',
      'old',
      'none',
      'odd',
    ]);
  });

  it('AC9 adds what the user owns and tells it apart', () => {
    const games = view({
      games: [game('mine')],
      expansions: [info('a', 'mine'), info('b', 'g', '2027-01-01')],
    });
    expect(ids(games)).toEqual([['g', 'b', 'new', 'old'], ['h'], ['mine', 'a']]);
    expect(games.map(({ isOwn }) => isOwn)).toEqual([false, false, true]);
    expect(games[0].expansions.map(({ isOwn }) => isOwn)).toEqual([true, false, false]);
    expect(games[2].expansions[0]).toMatchObject({ products: [], findings: [], revision: 0 });
  });

  it('AC9 shows the editions of the user', () => {
    const [first] = view({
      gameEdits: { g: { name: 'Mine', icon: 'x', image: '' } },
      expansionEdits: {
        old: { name: 'Edited', releases: [{ region: 'Europa', date: '2028-01-01' }] },
      },
    });
    expect(first).toMatchObject({ id: 'g', name: 'Mine', icon: 'x' });
    expect(first.expansions.map(({ name }) => name)).toEqual(['Edited', 'NEW']);
  });

  it('ignores a logo edit that only repeats the former logo of the catalog', () => {
    const catalog = {
      ...CATALOG,
      expansions: [{ ...expansion('old', 'g'), logo: 'new.webp', formerLogo: 'https://a.test/x' }],
    };
    const logo = (edited: string) =>
      view({ expansionEdits: { old: { name: 'Mine', logo: edited } } }, catalog)[0].expansions[0];
    expect(logo('https://a.test/x')).toMatchObject({ name: 'Mine', logo: 'new.webp' });
    expect(logo('https://b.test/y')).toMatchObject({ logo: 'https://b.test/y' });
    expect(logo('')).toMatchObject({ logo: '' });
  });

  it('ignores a release edit that only repeats the former releases of the catalog', () => {
    const before = [{ region: 'JP', date: '2026-01-01' }];
    const after = [{ region: 'EU', date: '2026-02-02' }];
    const catalog = {
      ...CATALOG,
      expansions: [{ ...expansion('old', 'g'), releases: after, formerReleases: before }],
    };
    const releases = (edited: typeof before) =>
      view({ expansionEdits: { old: { releases: edited } } }, catalog)[0].expansions[0].releases;
    expect(releases(before)).toEqual(after);
    expect(releases([])).toEqual([]);
  });

  it('drops the short name of the catalog when the user renames the expansion', () => {
    const catalog = { ...CATALOG, expansions: [{ ...expansion('old', 'g'), shortName: 'O' }] };
    const shown = (name?: string) =>
      view({ expansionEdits: name ? { old: { name } } : {} }, catalog)[0].expansions[0];
    expect(shown()).toMatchObject({ name: 'OLD', shortName: 'O' });
    expect(shown('OLD')).toMatchObject({ shortName: 'O' });
    expect(shown('Mine')).toMatchObject({ name: 'Mine', shortName: undefined });
  });

  it('AC9 keeps the hidden games hidden, with their expansions', () => {
    expect(ids(view({ hiddenGames: ['g'], expansions: [info('a', 'g')] }))).toEqual([['h']]);
  });

  it('shows the catalog once when the user owns the same', () => {
    expect(ids(view({ games: [game('g')], expansions: [info('new', 'g')] }))).toEqual(ids(view()));
  });

  it('moves an expansion of an unknown game to the first one', () => {
    expect(ids(view({ expansions: [info('lost', 'gone')] }))[0]).toEqual([
      'g',
      'new',
      'old',
      'lost',
    ]);
  });

  it('AC12 lists every expansion by release, also those of hidden games', () => {
    const list = viewExpansions(CATALOG, {
      ...LIBRARY.initial,
      hiddenGames: ['g'],
      expansions: [info('mine', 'h', '2025-06-01'), info('tie', 'h', '2026-01-01')],
    });
    expect(list.map(({ id }) => id)).toEqual(['new', 'tie', 'mine', 'old']);
    expect(list.map(({ isOwn }) => isOwn)).toEqual([false, true, true, false]);
  });

  it('survives without any game', () => {
    const empty = { games: [], collections: [], expansions: [] };
    expect(view({ expansions: [info('lost', 'gone')] }, empty)).toEqual([]);
  });

  describe('own collections', () => {
    const own = (id: string, name: string, gameId = 'g') => ({ id, gameId, name, logo: '' });
    const assigned = (id: string, collectionId: string) => ({ ...info(id, 'g'), collectionId });
    const first = (change: Partial<Library>) => {
      const [{ collections, expansions }] = view(change);
      return {
        collections: collections.map(({ id, isOwn }) => [id, isOwn]),
        assigned: Object.fromEntries(expansions.map(({ id, collectionId }) => [id, collectionId])),
      };
    };

    it('[coleccion-expansiones] AC9 adds them after those of the catalog, also the empty ones', () => {
      expect(
        first({
          collections: [own('mine', 'Mine'), own('other', 'Other', 'h')],
          expansions: [assigned('x', 'mine')],
        }),
      ).toMatchObject({
        collections: [
          ['c', false],
          ['mine', true],
        ],
        assigned: { x: 'mine' },
      });
    });

    it.each([
      ['name', own('mine', ' c ')],
      ['id', own('c', 'Other name')],
    ])(
      '[coleccion-expansiones] AC9 shows the one of the catalog instead of one with the same %s',
      (_, collection) => {
        expect(
          first({ collections: [collection], expansions: [assigned('x', collection.id)] }),
        ).toMatchObject({ collections: [['c', false]], assigned: { x: 'c' } });
      },
    );

    it('leaves without collection an expansion of one that does not exist', () => {
      expect(
        first({
          collections: [own('other', 'Other', 'h')],
          expansions: [assigned('x', 'gone'), assigned('y', 'other')],
        }).assigned,
      ).toMatchObject({ x: undefined, y: undefined });
    });

    it('does not carry the collection of a missing game to the first one', () => {
      const expansions = [{ ...info('x', 'gone'), collectionId: 'c' }];
      expect(first({ expansions }).assigned).toMatchObject({ x: undefined });
    });
  });
});
