import { NAME_LIMIT } from '@core/data/catalog/catalog';
import { seriesToCollections } from './series-to-collections';

const expansion = (id: string, series: string, gameId = 'g') => ({
  id,
  gameId,
  name: id,
  query: id,
  series,
  logo: '',
  releases: [],
  ideal: 6,
  max: 7,
  rates: {},
});
const collection = (id: string, name: string, gameId = 'g') => ({ id, gameId, name, logo: '' });
const convert = (...expansions: ReturnType<typeof expansion>[]) =>
  seriesToCollections({ collections: [], expansions });

describe('seriesToCollections', () => {
  it('[coleccion-expansiones] AC9 makes one collection for each game and name', () => {
    const result = convert(
      expansion('a', ' Megaevolución '),
      expansion('b', 'megaevolución'),
      expansion('c', 'Megaevolución', 'h'),
      expansion('d', ''),
    );
    expect(result.collections).toEqual([
      collection('megaevolucion', 'Megaevolución'),
      collection('megaevolucion', 'Megaevolución', 'h'),
    ]);
    expect(result.expansions).toEqual([
      { ...expansion('a', ''), collectionId: 'megaevolucion' },
      { ...expansion('b', ''), collectionId: 'megaevolucion' },
      { ...expansion('c', '', 'h'), collectionId: 'megaevolucion' },
      expansion('d', ''),
    ]);
  });

  it('[coleccion-expansiones] AC9 changes nothing when repeated', () => {
    const once = convert(expansion('a', 'One'), expansion('b', 'Two'));
    expect(seriesToCollections(once)).toEqual(once);
  });

  it('gives different ids to different names with the same letters', () => {
    const { collections } = convert(expansion('a', 'Set!'), expansion('b', 'Set?'));
    expect(collections.map(({ id }) => id)).toEqual(['set', 'set-2']);
    expect(convert(expansion('a', '***')).collections[0].id).toBe('coleccion');
  });

  it('reuses an existing collection and leaves an assigned expansion alone', () => {
    const assigned = { ...expansion('b', 'Other'), collectionId: 'x' };
    const result = seriesToCollections({
      collections: [collection('x', 'Base')],
      expansions: [expansion('a', 'base'), assigned],
    });
    expect(result.collections).toEqual([collection('x', 'Base')]);
    expect(result.expansions).toEqual([{ ...expansion('a', ''), collectionId: 'x' }, assigned]);
  });

  it('keeps the whole series when the name does not fit', () => {
    const long = 'a'.repeat(NAME_LIMIT + 5);
    const result = convert(expansion('a', long));
    expect(result.collections[0].name).toBe('a'.repeat(NAME_LIMIT));
    expect(result.expansions[0].series).toBe(long);
    expect(seriesToCollections(result)).toEqual(result);
  });
});
