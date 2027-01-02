import { latestUpdate, readExpansion, readGames } from './catalog';

const RAW = { id: 'base', name: 'Base', csv: '', finds: [] };

describe('readExpansion', () => {
  it('AC11 keeps the date of the last catalog change', () => {
    expect(readExpansion({ ...RAW, updated: '2026-12-08' }, 'pokemon')?.updated).toBe('2026-12-08');
  });

  it('leaves the date empty when the file has none', () => {
    expect(readExpansion(RAW, 'pokemon')?.updated).toBe('');
  });

  it('reads the short name, which only some files have', () => {
    expect(readExpansion({ ...RAW, shortName: 'B' }, 'pokemon')?.shortName).toBe('B');
    expect(readExpansion(RAW, 'pokemon')?.shortName).toBeUndefined();
    expect(readExpansion({ ...RAW, shortName: 1 }, 'pokemon')).toBeNull();
  });
});

describe('readGames', () => {
  const read = (collections?: unknown) =>
    readGames([{ id: 'g', name: 'G', expansions: ['a.json', 'b.json'], collections }]);
  const group = (id: string, ...expansions: string[]) => ({ id, name: id, expansions });

  it('tells which collection each expansion file belongs to', () => {
    const [{ files, collections }] = read([
      { ...group('c', 'a.json'), logo: 'javascript:x', logoEn: 'javascript:x' },
      { ...group('d', 'b.json'), logo: 'assets/logo.webp' },
    ]) ?? [{ files: [], collections: [] }];
    expect(files).toEqual([
      { file: 'a.json', collectionId: 'c' },
      { file: 'b.json', collectionId: 'd' },
    ]);
    expect(collections).toEqual([
      { id: 'c', gameId: 'g', name: 'c', logo: '', logoEn: '' },
      { id: 'd', gameId: 'g', name: 'd', logo: 'assets/logo.webp', logoEn: '' },
    ]);
  });

  it('reads a game without collections', () => {
    expect(read()?.[0].collections).toEqual([]);
  });

  it.each([
    ['a file in two collections', [group('c', 'a.json'), group('d', 'a.json')]],
    ['a file twice in one', [group('c', 'a.json', 'a.json')]],
    ['a file the game does not have', [group('c', 'z.json')]],
    ['a repeated id', [group('c', 'a.json'), group('c', 'b.json')]],
    ['a collection without name', [{ id: 'c', expansions: [] }]],
  ])('rejects %s', (_, collections) => {
    expect(read(collections)).toBeNull();
  });
});

describe('latestUpdate', () => {
  it('returns the newest date', () => {
    expect(latestUpdate(['2026-12-08', '2027-01-02', '', '2026-12-14'])).toBe('2027-01-02');
  });

  it('returns nothing without dates', () => {
    expect(latestUpdate([])).toBe('');
  });
});
