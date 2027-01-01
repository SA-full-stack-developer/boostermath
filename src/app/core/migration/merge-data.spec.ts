import { ExpansionData, LIBRARY } from '@core/data/user/user-data';
import { mergeCalendars, mergeExpansions, mergeLibraries, mergeNews } from './merge-data';

const data = (change: Partial<ExpansionData> = {}) => ({
  seedRevision: 0,
  seedKeys: [],
  findings: [],
  products: {},
  rates: {},
  ...change,
});

describe('mergeExpansions', () => {
  it('AC5 remembers the seeds of both, so a deleted one does not return', () => {
    expect(
      mergeExpansions(
        data({ seedRevision: 1, seedKeys: ['saved', 'both'] }),
        data({ seedRevision: 2, seedKeys: ['both', 'old'] }),
      ),
    ).toMatchObject({ seedRevision: 2, seedKeys: ['saved', 'both', 'old'] });
    expect(mergeExpansions(data({ seedRevision: 3 }), data()).seedRevision).toBe(3);
  });

  it('prefers what the user saved and completes it with the old data', () => {
    expect(
      mergeExpansions(
        data({
          ideal: 3,
          rates: { JPY: 1 },
          products: { x: { notes: 'saved', edits: { name: 'Saved' } } },
        }),
        data({
          ideal: 9,
          max: 9,
          rates: { JPY: 9, CNY: 9 },
          products: {
            x: { notes: 'old', photo: 'old', edits: { name: 'Old', origin: 'Old' } },
            y: { isWished: true },
          },
        }),
      ),
    ).toMatchObject({
      ideal: 3,
      max: 9,
      rates: { JPY: 1, CNY: 9 },
      products: {
        x: { notes: 'saved', photo: 'old', edits: { name: 'Saved', origin: 'Old' } },
        y: { isWished: true },
      },
    });
  });
});

describe('mergeLibraries', () => {
  it('prefers what the user saved and completes it with the old data', () => {
    const game = (id: string, name: string) => ({ id, name, icon: '', image: '' });
    const expansion = (id: string, name: string) => ({
      id,
      gameId: 'g',
      name,
      query: '',
      series: '',
      logo: '',
      releases: [],
      ideal: 6,
      max: 7,
      rates: {},
    });
    const library = (name: string, ids: string[]) => {
      const record = <T>(value: T) => Object.fromEntries(ids.map((id) => [id, value]));
      return {
        games: ids.map((id) => game(id, name)),
        gameEdits: record({ name, icon: '', image: '' }),
        hiddenGames: ids,
        collections: [],
        expansions: ids.map((id) => expansion(id, name)),
        expansionEdits: record({ name }),
        game: name,
        expansion: name,
        lastExpansions: record(name),
        recentExpansions: ids,
      };
    };
    const both = <T>(saved: T, old: T) => ({ a: saved, b: old });
    const saved = library('Saved', ['a']);
    const old = library('Old', ['a', 'b']);
    expect(mergeLibraries(saved, old)).toEqual({
      collections: [],
      games: [game('a', 'Saved'), game('b', 'Old')],
      gameEdits: both(saved.gameEdits['a'], old.gameEdits['b']),
      hiddenGames: ['a', 'b'],
      expansions: [expansion('a', 'Saved'), expansion('b', 'Old')],
      expansionEdits: both({ name: 'Saved' }, { name: 'Old' }),
      game: 'Saved',
      expansion: 'Saved',
      lastExpansions: both('Saved', 'Old'),
      recentExpansions: ['a', 'b'],
    });
    expect(mergeLibraries(LIBRARY.initial, old)).toEqual(old);
  });
});

describe('mergeLibraries with collections', () => {
  const collection = (id: string, name: string, gameId = 'g') => ({ id, gameId, name, logo: '' });
  const expansion = (id: string, collectionId: string, gameId = 'g') => ({
    id,
    gameId,
    name: id,
    query: id,
    series: '',
    logo: '',
    releases: [],
    ideal: 6,
    max: 7,
    rates: {},
    collectionId,
  });
  const saved = {
    ...LIBRARY.initial,
    collections: [collection('mine', 'Base'), collection('kept', 'Renamed')],
    expansions: [expansion('x', 'mine')],
  };
  const migrated = {
    ...LIBRARY.initial,
    collections: [
      collection('base', ' BASE '),
      collection('kept', 'Old name'),
      collection('base', 'Base', 'h'),
    ],
    expansions: [
      expansion('x', 'base'),
      expansion('y', 'base'),
      expansion('z', 'kept'),
      expansion('w', 'base', 'h'),
    ],
  };
  const merged = mergeLibraries(saved, migrated);

  it('[coleccion-expansiones] AC9 joins by game and name and loses no collection', () => {
    expect(merged.collections).toEqual([
      collection('mine', 'Base'),
      collection('kept', 'Renamed'),
      collection('old-name', 'Old name'),
      collection('base', 'Base', 'h'),
    ]);
  });

  it('[coleccion-expansiones] AC9 moves the migrated expansions to the saved collection', () => {
    expect(merged.expansions.map(({ id, collectionId }) => [id, collectionId])).toEqual([
      ['x', 'mine'],
      ['y', 'mine'],
      ['z', 'old-name'],
      ['w', 'base'],
    ]);
  });

  it('[coleccion-expansiones] AC9 changes nothing when repeated', () => {
    expect(mergeLibraries(merged, migrated)).toEqual(merged);
  });

  it('[coleccion-expansiones] AC9 prefers the name to the id and frees a taken id', () => {
    const renamed = { ...LIBRARY.initial, collections: [collection('base', 'Promos')] };
    const old = {
      ...LIBRARY.initial,
      collections: [collection('base', 'Base'), collection('base-2', 'Promos')],
      expansions: [expansion('a', 'base'), expansion('b', 'base-2')],
    };
    const result = mergeLibraries(renamed, old);

    expect(result.collections).toEqual([
      collection('base', 'Promos'),
      collection('base-2', 'Base'),
    ]);
    expect(result.expansions.map(({ collectionId }) => collectionId)).toEqual(['base-2', 'base']);
  });
});

describe('mergeCalendars', () => {
  it('joins both without repeating', () => {
    const entry = (id: string, title: string) => ({ id, title, date: '', color: '' });
    expect(
      mergeCalendars(
        { mine: [entry('a', 'Saved')], hidden: ['x', 'y'] },
        { mine: [entry('a', 'Old'), entry('b', 'Old')], hidden: ['y', 'z'] },
      ),
    ).toEqual({ mine: [entry('a', 'Saved'), entry('b', 'Old')], hidden: ['x', 'y', 'z'] });
  });
});

describe('mergeNews', () => {
  it('joins both without repeating', () => {
    const web = (url: string, name: string) => ({ url, name });
    expect(
      mergeNews(
        { mine: [web('a', 'Saved')], hidden: ['x', 'y'] },
        { mine: [web('a', 'Old'), web('b', 'Old')], hidden: ['y', 'z'] },
      ),
    ).toEqual({ mine: [web('a', 'Saved'), web('b', 'Old')], hidden: ['x', 'y', 'z'] });
  });
});
