import { ExpansionInfo } from '@core/data/catalog/catalog';
import {
  CatalogSource,
  canRemoveGame,
  createExpansion,
  createGame,
  deleteExpansion,
  deleteGame,
  editExpansion,
  editGame,
  hideGame,
  restoreExpansion,
  showHiddenGames,
} from './library-edit';
import { LIBRARY, Library } from '@core/data/user/user-data';

const game = (id: string) => ({ id, name: id.toUpperCase(), icon: '', image: '' });
const info = (id: string, gameId: string): ExpansionInfo => ({
  id,
  gameId,
  name: id.toUpperCase(),
  query: id,
  series: 'S',
  logo: '',
  releases: [{ region: 'Europa', date: '2026-01-01' }],
  ideal: 6,
  max: 7.5,
  rates: {},
});
const CATALOG: CatalogSource = {
  games: [game('pokemon')],
  collections: [],
  expansions: [info('base', 'pokemon')],
};
const library = (change: Partial<Library> = {}) => ({ ...LIBRARY.initial, ...change });
const fields = (name: string) => ({ name, icon: 'A', image: '' });

describe('library-edit', () => {
  describe('createGame', () => {
    it.each(['constructor', 'prototype'])('never uses the reserved id %s', (name) => {
      expect(createGame(library(), CATALOG, fields(name)).id).toBe(`${name}-2`);
      expect(createExpansion(library(), CATALOG, 'pokemon', { name, logo: '' }).id).toBe(
        `${name}-2`,
      );
    });

    it('AC1 adds an own game with an id from its name', () => {
      const { library: next, id } = createGame(library(), CATALOG, fields('Lorcana TCG'));
      expect(id).toBe('lorcana-tcg');
      expect(next.games).toEqual([
        { id: 'lorcana-tcg', name: 'Lorcana TCG', icon: 'A', image: '' },
      ]);
    });

    it('never reuses the id of another game', () => {
      const first = createGame(library(), CATALOG, fields('Pokémon')).id;
      expect(first).toBe('pokemon-2');
      const own = library({ games: [game('pokemon-2')] });
      expect(createGame(own, CATALOG, fields('Pokemon')).id).toBe('pokemon-3');
    });

    it('falls back to a generic id when the name has no letters', () => {
      expect(createGame(library(), CATALOG, fields('***')).id).toBe('juego');
    });
  });

  describe('editGame', () => {
    it('changes an own game in place', () => {
      const next = editGame(library({ games: [game('own')] }), CATALOG, 'own', fields('Mine'));
      expect(next.games).toEqual([{ id: 'own', ...fields('Mine') }]);
      expect(next.gameEdits).toEqual({});
    });

    it('AC3 saves the edit of a catalog game apart and leaves the catalog alone', () => {
      const next = editGame(library(), CATALOG, 'pokemon', fields('Poké'));
      expect(next.gameEdits).toEqual({ pokemon: fields('Poké') });
      expect(next.games).toEqual([]);
      expect(CATALOG.games[0].name).toBe('POKEMON');
    });

    it('drops the edit when the catalog game is back to its original', () => {
      const edited = library({ gameEdits: { pokemon: fields('Poké') } });
      expect(editGame(edited, CATALOG, 'pokemon', game('pokemon')).gameEdits).toEqual({});
    });
  });

  describe('deleteGame', () => {
    const own = library({
      games: [game('own')],
      expansions: [info('a', 'own'), info('b', 'own'), info('c', 'pokemon')],
      expansionEdits: { a: { name: 'X' } },
      lastExpansions: { own: 'a', pokemon: 'base' },
      recentExpansions: ['a', 'base', 'b'],
      game: 'own',
      expansion: 'b',
    });

    it('AC6 removes the game, its own expansions and every reference to them', () => {
      const { library: next, removed } = deleteGame(own, CATALOG, 'own');
      expect(removed).toEqual(['a', 'b']);
      expect(next.games).toEqual([]);
      expect(next.expansions.map(({ id }) => id)).toEqual(['c']);
      expect(next.expansionEdits).toEqual({});
      expect(next.lastExpansions).toEqual({ pokemon: 'base' });
      expect(next.recentExpansions).toEqual(['base']);
      expect(next.game).toBe('');
      expect(next.expansion).toBe('');
    });

    it('AC6 leaves the data of other games exactly as it was', () => {
      const other = {
        games: [game('own'), game('keep')],
        expansions: [info('a', 'own'), info('k', 'keep'), info('c', 'pokemon')],
        expansionEdits: { a: { name: 'X' }, base: { name: 'Y' }, k: { series: 'Z' } },
        lastExpansions: { own: 'a', keep: 'k', pokemon: 'base' },
        recentExpansions: ['k', 'a', 'base'],
        hiddenGames: [],
        gameEdits: { pokemon: fields('P') },
      };
      const { library: next } = deleteGame(library(other), CATALOG, 'own');
      expect(next).toEqual(
        library({
          ...other,
          games: [game('keep')],
          expansions: [info('k', 'keep'), info('c', 'pokemon')],
          expansionEdits: { base: { name: 'Y' }, k: { series: 'Z' } },
          lastExpansions: { keep: 'k', pokemon: 'base' },
          recentExpansions: ['k', 'base'],
        }),
      );
    });

    it('does not delete a catalog game', () => {
      expect(deleteGame(own, CATALOG, 'pokemon')).toEqual({ library: own, removed: [] });
    });

    it('AC7 does not delete the last visible game', () => {
      const alone = library({ games: [game('own')], hiddenGames: ['pokemon'] });
      expect(deleteGame(alone, CATALOG, 'own').library).toBe(alone);
    });
  });

  describe('hide and show', () => {
    it('AC7 hides a catalog game and keeps its data', () => {
      const start = library({ games: [game('own')], lastExpansions: { pokemon: 'base' } });
      const next = hideGame(start, CATALOG, 'pokemon');
      expect(next.hiddenGames).toEqual(['pokemon']);
      expect(next.lastExpansions).toEqual({ pokemon: 'base' });
      expect(showHiddenGames(next).hiddenGames).toEqual([]);
    });

    it('AC7 does not hide the last visible game', () => {
      const start = library();
      expect(canRemoveGame(start, CATALOG)).toBe(false);
      expect(hideGame(start, CATALOG, 'pokemon')).toBe(start);
      expect(canRemoveGame(library({ games: [game('own')] }), CATALOG)).toBe(true);
    });

    it('does not hide an own game', () => {
      const start = library({ games: [game('own')] });
      expect(hideGame(start, CATALOG, 'own')).toBe(start);
    });
  });

  describe('createExpansion', () => {
    it('AC2 adds an empty expansion with the default limits', () => {
      const { library: next, id } = createExpansion(library(), CATALOG, 'pokemon', {
        name: 'Primer capítulo',
        logo: '',
      });
      expect(id).toBe('primer-capitulo');
      expect(next.expansions).toEqual([
        expect.objectContaining({
          id,
          gameId: 'pokemon',
          name: 'Primer capítulo',
          query: 'Primer capítulo',
          series: '',
          releases: [],
          ideal: 6,
          max: 7.5,
        }),
      ]);
      expect(next.expansions[0].rates).toEqual(expect.objectContaining({ JPY: 177.5 }));
    });

    it('keeps the release dates it is given', () => {
      const releases = [{ region: 'Japón', date: '2026-02-01' }];
      const { library: next } = createExpansion(library(), CATALOG, 'pokemon', {
        name: 'Uno',
        logo: '',
        releases,
      });
      expect(next.expansions[0].releases).toEqual(releases);
    });

    it('avoids ids of the catalog, own expansions and stored data', () => {
      const start = library({ expansions: [info('base-2', 'pokemon')] });
      const make = (stored: string[]) =>
        createExpansion(start, CATALOG, 'pokemon', { name: 'Base', logo: '' }, stored).id;
      expect(make([])).toBe('base-3');
      expect(make(['base-3'])).toBe('base-4');
      expect(createExpansion(start, CATALOG, 'pokemon', { name: '¿?', logo: '' }).id).toBe(
        'expansion',
      );
    });
  });

  describe('editExpansion', () => {
    const change = { name: 'Nueva', series: 'T', logo: 'https://x/y.png', releases: [] };

    it('AC8b changes an own expansion and keeps its id', () => {
      const next = editExpansion(
        library({ expansions: [info('own', 'pokemon')] }),
        CATALOG,
        'own',
        change,
      );
      expect(next.expansions).toEqual([{ ...info('own', 'pokemon'), ...change }]);
    });

    it('AC9 moves an own expansion and forgets it as last of the old game', () => {
      const start = library({
        games: [game('own')],
        expansions: [info('lost', 'gone')],
        lastExpansions: { gone: 'lost', pokemon: 'base' },
      });
      const next = editExpansion(start, CATALOG, 'lost', { ...change, gameId: 'own' });
      expect(next.expansions[0].gameId).toBe('own');
      expect(next.lastExpansions).toEqual({ pokemon: 'base' });
    });

    it('does not edit a catalog expansion', () => {
      const start = library();
      expect(editExpansion(start, CATALOG, 'base', change)).toBe(start);
    });
  });

  it('AC3 restores a catalog expansion without touching the rest', () => {
    const start = library({
      expansionEdits: { base: { name: 'Otra' }, other: { name: 'Y' } },
      lastExpansions: { pokemon: 'base' },
    });
    const next = restoreExpansion(start, 'base');
    expect(next.expansionEdits).toEqual({ other: { name: 'Y' } });
    expect(next.lastExpansions).toEqual({ pokemon: 'base' });
  });

  describe('deleteExpansion', () => {
    it('AC8 removes an own expansion and every reference to it', () => {
      const start = library({
        expansions: [info('own', 'pokemon')],
        lastExpansions: { pokemon: 'own' },
        recentExpansions: ['own', 'base'],
        expansion: 'own',
      });
      const next = deleteExpansion(start, CATALOG, 'own');
      expect(next.expansions).toEqual([]);
      expect(next.lastExpansions).toEqual({});
      expect(next.recentExpansions).toEqual(['base']);
      expect(next.expansion).toBe('');
    });

    it('AC8 does not delete a catalog expansion', () => {
      const start = library();
      expect(deleteExpansion(start, CATALOG, 'base')).toBe(start);
    });
  });

  describe('collections of the expansions', () => {
    const collection = (id: string, gameId: string) => ({ id, gameId, name: id, logo: '' });
    const catalog = { ...CATALOG, collections: [collection('published', 'pokemon')] };
    const before = library({
      games: [game('own'), game('two')],
      collections: [collection('a', 'own'), collection('b', 'two')],
      expansions: [{ ...info('x', 'own'), collectionId: 'a' }],
    });
    const edited = (change: { gameId?: string; collectionId?: string }) => {
      const current = { name: 'X', series: 'S', logo: '', releases: [], ...change };
      return editExpansion(before, catalog, 'x', current).expansions[0];
    };

    it('[coleccion-expansiones] AC6 deletes the collections of a deleted own game', () => {
      expect(deleteGame(before, catalog, 'own').library.collections).toEqual([
        collection('b', 'two'),
      ]);
    });

    it('creates an expansion in a collection', () => {
      const fields = { name: 'N', logo: '', collectionId: 'a' };
      const { library: next } = createExpansion(before, catalog, 'own', fields);
      expect(next.expansions.at(-1)?.collectionId).toBe('a');
      const loose = createExpansion(before, catalog, 'own', { ...fields, collectionId: '' });
      expect(loose.library.expansions.at(-1)).not.toHaveProperty('collectionId');
    });

    it('keeps, changes or removes the collection of an edited expansion', () => {
      expect(edited({}).collectionId).toBe('a');
      expect(edited({ collectionId: 'c' }).collectionId).toBe('c');
      expect(edited({ collectionId: '' })).not.toHaveProperty('collectionId');
    });

    it('drops the collection on a change of game unless it is one of the new game', () => {
      expect(edited({ gameId: 'two' })).not.toHaveProperty('collectionId');
      const namesake = { ...before, collections: [...before.collections, collection('a', 'two')] };
      const moved = { name: 'X', series: '', logo: '', releases: [], gameId: 'two' };
      expect(editExpansion(namesake, catalog, 'x', moved).expansions[0]).not.toHaveProperty(
        'collectionId',
      );
      expect(edited({ gameId: 'two', collectionId: 'a' })).not.toHaveProperty('collectionId');
      expect(edited({ gameId: 'two', collectionId: 'b' }).collectionId).toBe('b');
      expect(edited({ gameId: 'pokemon', collectionId: 'published' }).collectionId).toBe(
        'published',
      );
    });
  });
});
