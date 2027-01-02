import { fromOldExport, fromStorageDump, isOldExport } from './legacy-file';

const GAME = { id: 'g-mio', name: 'Mío', icon: '📦', img: '' };
const expansion = (id: string, change = {}) => ({
  v: 3,
  id,
  name: id,
  game: 'pokemon',
  csv: '',
  finds: [],
  ...change,
});
const dump = (change = {}) => ({
  format: 'boostermath-v1-storage',
  version: 1,
  keys: { 'boostermath.v1.s.a': '{"csv":"x"}' },
  ...change,
});

describe('isOldExport', () => {
  it.each([expansion('a'), { v: 3, all: true, exps: [] }])('recognises %o', (data) =>
    expect(isOldExport(data)).toBe(true),
  );

  it.each([null, 5, [], {}, { csv: '' }, { finds: [] }, { all: true }, { exps: [] }])(
    'does not recognise %o',
    (data) => expect(isOldExport(data)).toBe(false),
  );
});

describe('fromOldExport', () => {
  it('AC8 takes one expansion as its own state, information and edits', () => {
    const data = expansion('a', { ok: 5, fav: { Box: true } });
    const legacy = fromOldExport(data);
    expect(legacy?.states).toEqual({ a: data });
    expect(legacy?.meta.custom).toEqual([data]);
    expect(legacy?.meta.expOv).toEqual({ a: data });
    expect(legacy?.meta.games).toEqual([]);
    expect([legacy?.ui, legacy?.cal, legacy?.news]).toEqual([{}, {}, {}]);
  });

  it('AC8 takes every expansion and each game once, the list of games first', () => {
    const legacy = fromOldExport({
      v: 3,
      all: true,
      games: [GAME],
      exps: [
        expansion('a', { game: 'g-mio', gameDef: { ...GAME, name: 'Old' } }),
        expansion('b', { gameDef: { id: 'g-otro', name: 'Otro' } }),
      ],
    });
    expect(Object.keys(legacy?.states ?? {})).toEqual(['a', 'b']);
    expect(legacy?.meta.games).toEqual([GAME, { id: 'g-otro', name: 'Otro' }]);
  });

  it.each([
    ['not an export', { a: 1 }],
    ['an expansion that is not an object', { all: true, exps: [5] }],
    ['an expansion without id', { all: true, exps: [{ name: 'a', csv: '', finds: [] }] }],
    ['an expansion without name', { id: 'a', csv: '', finds: [] }],
    ['an expansion without csv', { all: true, exps: [{ id: 'a', name: 'a', finds: [] }] }],
    ['a damaged finding', expansion('a', { finds: [{ n: 'Box' }] })],
    ['damaged marks', expansion('a', { fav: 'x' })],
    ['the same expansion twice', { all: true, exps: [expansion('a'), expansion('a')] }],
    ['damaged games', { all: true, games: {}, exps: [] }],
    ['a damaged game definition', expansion('a', { gameDef: { name: 'x' } })],
  ])('AC5 rejects %s', (_, data) => expect(fromOldExport(data)).toBeNull());
});

describe('fromStorageDump', () => {
  it('AC8 reads the old keys', () => {
    expect(fromStorageDump(dump())?.states).toEqual({ a: { csv: 'x' } });
  });

  it.each([
    ['another format', dump({ format: 'x' })],
    ['another version', dump({ version: 2 })],
    ['keys that are not texts', dump({ keys: { 'boostermath.v1.s.a': {} } })],
    ['no keys', dump({ keys: undefined })],
    ['damaged data', dump({ keys: { 'boostermath.v1.s.a': '{' } })],
  ])('AC5 rejects %s', (_, data) => expect(fromStorageDump(data)).toBeNull());
});
