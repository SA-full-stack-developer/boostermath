import { LIBRARY } from './user-data';
import { decode, encode } from '@core/storage/stored-data';

const expansion = {
  id: 'mine',
  gameId: 'pokemon',
  name: 'Mine',
  query: 'mine',
  series: 'Megaevolución',
  logo: '',
  releases: [{ region: 'Europa', date: '2026-01-01' }],
  ideal: 5,
  max: 7,
  rates: { JPY: 180 },
};
const V1 = {
  games: [{ id: 'g', name: 'G', icon: '', image: '' }],
  gameEdits: { pokemon: { name: 'P', icon: '', image: '' } },
  hiddenGames: ['x'],
  expansions: [expansion, { ...expansion, id: 'loose', series: '' }],
  expansionEdits: { base: { series: 'Kept' } },
  game: 'pokemon',
  expansion: 'mine',
  lastExpansions: { pokemon: 'mine' },
  recentExpansions: ['mine'],
};
const stored = (v: number, data: unknown) => JSON.stringify({ v, data });

describe('LIBRARY', () => {
  it('[coleccion-expansiones] AC9 turns the series of version 1 into collections', () => {
    expect(decode(LIBRARY, stored(1, V1))).toEqual({
      status: 'valid',
      value: {
        ...V1,
        collections: [{ id: 'megaevolucion', gameId: 'pokemon', name: 'Megaevolución', logo: '' }],
        expansions: [{ ...expansion, series: '', collectionId: 'megaevolucion' }, V1.expansions[1]],
      },
    });
  });

  it('[coleccion-expansiones] AC9 reads the same after saving and reading again', () => {
    const first = decode(LIBRARY, stored(1, V1));
    const text = first.status === 'valid' ? encode(LIBRARY, first.value) : null;
    expect(text).toContain('"v":2');
    expect(decode(LIBRARY, text)).toEqual(first);
  });

  it.each([
    ['without a list', { ...V1, games: undefined }],
    ['with a wrong expansion', { ...V1, expansions: [{ id: 'x' }] }],
    ['with expansions that are not a list', { ...V1, expansions: {} }],
    ['not an object', 5],
  ])('[coleccion-expansiones] AC9 keeps damaged version 1 data %s as damaged', (_, data) => {
    expect(decode(LIBRARY, stored(1, data))).toEqual({ status: 'damaged' });
  });

  it('is damaged when a collection is malformed', () => {
    const collection = { id: 'a', gameId: 'pokemon', name: 'A', logo: '' };
    const withCollections = (collections: unknown) =>
      decode(LIBRARY, stored(2, { ...V1, collections })).status;

    expect(withCollections([collection])).toBe('valid');
    expect(withCollections([{ ...collection, logo: undefined }])).toBe('damaged');
    expect(withCollections([{ ...collection, name: 1 }])).toBe('damaged');
    expect(withCollections({})).toBe('damaged');
  });

  it('is damaged in version 2 without collections and newer in version 3', () => {
    expect(decode(LIBRARY, stored(2, V1))).toEqual({ status: 'damaged' });
    expect(decode(LIBRARY, stored(3, V1))).toEqual({ status: 'newer' });
  });
});
