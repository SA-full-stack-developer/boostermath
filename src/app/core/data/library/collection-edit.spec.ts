import { createCollection, deleteCollection, editCollection } from './collection-edit';
import { LIBRARY } from '@core/data/user/user-data';

const collection = (id: string, gameId = 'g', name = id) => ({ id, gameId, name, logo: '' });
const expansion = (id: string, gameId: string, collectionId: string) => ({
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
const CATALOG = { games: [], expansions: [], collections: [collection('megaevolucion')] };
const library = {
  ...LIBRARY.initial,
  collections: [collection('mine'), collection('mine', 'h'), collection('megaevolucion')],
  expansions: [
    expansion('a', 'g', 'mine'),
    expansion('b', 'h', 'mine'),
    expansion('c', 'g', 'megaevolucion'),
  ],
};
const fields = { name: 'New', logo: 'https://s.test/logo.png' };

describe('collection-edit', () => {
  it('adds an own collection with an id not used in its game', () => {
    const { library: next, id } = createCollection(library, CATALOG, 'g', {
      ...fields,
      name: 'Mine',
    });
    expect(id).toBe('mine-2');
    expect(next.collections.at(-1)).toEqual({ id, gameId: 'g', ...fields, name: 'Mine' });
  });

  it('never takes the id of a collection of the catalog', () => {
    const name = 'Megaevolucion';
    const empty = { ...LIBRARY.initial };
    expect(createCollection(empty, CATALOG, 'g', { ...fields, name }).id).toBe('megaevolucion-2');
  });

  it('changes only the own collection of that game', () => {
    const next = editCollection(library, CATALOG, 'g', 'mine', fields);
    expect(next.collections).toEqual([
      { id: 'mine', gameId: 'g', ...fields },
      ...library.collections.slice(1),
    ]);
    expect(next.expansions).toEqual(library.expansions);
  });

  it('[coleccion-expansiones] AC6 deletes it and leaves its expansions without collection', () => {
    const next = deleteCollection(library, CATALOG, 'g', 'mine');
    const { collectionId, ...loose } = library.expansions[0];
    expect(collectionId).toBe('mine');
    expect(next).toEqual({
      ...library,
      collections: library.collections.slice(1),
      expansions: [loose, ...library.expansions.slice(1)],
    });
    expect(next.expansions[0]).not.toHaveProperty('collectionId');
  });

  it.each(['megaevolucion', 'unknown'])(
    '[coleccion-expansiones] AC7 blocks editing and deleting %s',
    (id) => {
      expect(editCollection(library, CATALOG, 'g', id, fields)).toBe(library);
      expect(deleteCollection(library, CATALOG, 'g', id)).toBe(library);
    },
  );
});
