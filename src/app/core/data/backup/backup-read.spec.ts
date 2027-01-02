import { CatalogExpansion, readExpansion, readGames } from '@core/data/catalog/catalog';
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
import { RATES } from '@core/data/rates/rates';
import { CALENDAR, LIBRARY, NEWS, expansionDefinition } from '@core/data/user/user-data';
import { mergeBackup } from './backup-merge';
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
const base = readExpansion(
  {
    id: 'base',
    name: 'Base',
    rel: [['ES', '2026-01-01']],
    logo: 'https://img.test/base.png',
    fx: { JPY: 180 },
    csv: 'Box;9;50;;;ES;;;box',
    finds: [],
  },
  'pokemon',
) as CatalogExpansion;
const small = { games: catalog.games, expansions: [base] };

const oldExpansion = (change = {}) => ({
  v: 3,
  id: 'base',
  game: 'pokemon',
  serie: '',
  name: 'Base',
  rel: [['ES', '2026-01-01']],
  logo: 'https://img.test/base.png',
  ok: 6,
  mx: 7.5,
  csv: 'Box;9;50;;;ES;;',
  finds: [],
  ...change,
});
const read = (data: unknown) => readFile(JSON.stringify(data), small);
const incoming = (data: unknown) => {
  const result = read(data);
  if (typeof result === 'string') throw new Error(result);
  return result;
};
const newFile = (change = {}) => ({
  format: 'boostermath-backup',
  version: 1,
  scope: 'all',
  exportedAt: 1,
  games: [],
  gameEdits: {},
  hiddenGames: [],
  expansions: [],
  expansionEdits: {},
  data: {},
  ...change,
});
const dump = (keys: Record<string, unknown>, change = {}) => ({
  format: 'boostermath-v1-storage',
  version: 1,
  keys: Object.fromEntries(
    Object.entries(keys).map(([key, value]) => [`boostermath.v1.${key}`, JSON.stringify(value)]),
  ),
  ...change,
});

describe('readFile', () => {
  it('AC5 tells a text that is not JSON', () => {
    expect(readFile('{"a":', small)).toBe('notJson');
  });

  it.each([null, 5, 'x', [], {}, { format: 'other' }, { csv: 'x' }])(
    'AC5 tells that %o is not from BoosterMath',
    (data) => expect(read(data)).toBe('notBoosterMath'),
  );

  it('reads a new file with the strict validator', () => {
    expect(incoming(newFile()).discarded).toEqual({ findings: 0, marks: 0 });
    expect(read(newFile({ version: 2 }))).toBe('newer');
    expect(read(newFile({ scope: 'x' }))).toBe('invalid');
  });

  it('AC8 converts an old expansion and counts what is discarded', () => {
    const result = incoming(
      oldExpansion({
        finds: [
          { n: 'Box', s: 'Shop', p: 40 },
          { n: 'Lost', s: 'Shop', p: 1 },
        ],
        fav: { Box: true, Lost: true, Gone: 2 },
      }),
    );
    expect(result.scope).toBe('expansion');
    expect(result.data['base'].findings.map(({ productId }) => productId)).toEqual(['base/box']);
    expect(result.data['base'].products['base/box']).toEqual(
      expect.objectContaining({ isFavorite: true }),
    );
    expect(result.discarded).toEqual({ findings: 1, marks: 2 });
    expect([result.expansions, result.calendar, result.news]).toEqual([[], undefined, undefined]);
    expect(result.rates).toEqual({});
  });

  it('keeps only the expansion edits that differ from the catalog', () => {
    expect(incoming(oldExpansion()).expansionEdits).toEqual({});
    expect(incoming(oldExpansion({ name: 'Otra', serie: 'S' })).expansionEdits).toEqual({
      base: { name: 'Otra', series: 'S' },
    });
  });

  it('creates the own expansion and game of an old export', () => {
    const own = oldExpansion({
      id: 'mia',
      name: 'Mía',
      game: 'g-mio',
      csv: 'Caja;1;;;;ES;;',
      gameDef: { id: 'g-mio', name: 'Mío', icon: '📦', img: '' },
    });
    const result = incoming({ v: 3, all: true, games: [], exps: [own] });
    expect(result.scope).toBe('all');
    expect(result.games).toEqual([{ id: 'g-mio', name: 'Mío', icon: '📦', image: '' }]);
    expect(result.expansions.map(({ id, gameId }) => [id, gameId])).toEqual([['mia', 'g-mio']]);
    expect(result.expansionEdits).toEqual({});
    expect(Object.keys(result.data['mia'].products)).toEqual(['mia/caja']);
  });

  it('ADR-057 counts as edited only the old rates that are not published', () => {
    const fx = (change: object) =>
      incoming(oldExpansion({ fx: { CNY: 7.524, TWD: 36.8, ...change } })).rates;
    expect(fx({ JPY: 177.5 })).toEqual({});
    expect(fx({ JPY: 190, HKD: -1 })).toEqual({ JPY: 190 });
  });

  it('ADR-057 takes each old rate from the latest released expansion', () => {
    const older = oldExpansion({ fx: { JPY: 190, CNY: 8 } });
    const rel = [['ES', '2026-06-01']];
    const newer = oldExpansion({ id: 'mia', name: 'Mía', rel, fx: { JPY: 200 } });
    const { rates } = incoming({ v: 3, all: true, games: [], exps: [older, newer] });

    expect(rates).toEqual({ JPY: 200, CNY: 8 });
  });

  it('only adds what an orphan name brings to an expansion that is not in the file', () => {
    const far = { ...base.products[0], name: 'Far', id: 'more/far' };
    const two = { ...small, expansions: [base, { ...base, id: 'more', products: [far] }] };
    const result = readFile(JSON.stringify(oldExpansion({ fav: { Far: true } })), two);
    if (typeof result === 'string') throw new Error(result);
    const local = {
      ...expansionDefinition('more').initial,
      ideal: 3,
      products: { 'more/far': { hasExtras: false, edits: { packs: 3 } } },
    };
    const edits = { expansionEdits: { more: { name: 'Mi more' } } };
    const { next, summary } = mergeBackup(
      {
        library: { status: 'valid', value: { ...LIBRARY.initial, ...edits } },
        calendar: { status: 'valid', value: CALENDAR.initial },
        news: { status: 'valid', value: NEWS.initial },
        rates: { status: 'valid', value: RATES.initial },
        expansions: { more: { status: 'valid', value: local } },
      },
      result,
      two,
    );

    expect(next.expansions['more']).toMatchObject({
      value: {
        ideal: 3,
        products: { 'more/far': { isFavorite: true, hasExtras: false, edits: { packs: 3 } } },
      },
    });
    expect(next.library).toMatchObject({ value: edits });
    expect(summary.overwritten).toEqual([]);
  });

  it('AC5 rejects a whole old file for one invalid value', () => {
    expect(read(oldExpansion({ finds: [{ n: 'Box' }] }))).toBe('invalid');
    expect(read(oldExpansion({ id: 'con espacio' }))).toBe('invalid');
    expect(read({ v: 3, all: true, exps: [5] })).toBe('invalid');
  });

  it.each([
    ['old export', { v: 3, all: true, exps: [] }],
    ['dump of the old keys', dump({})],
  ])('AC5 rejects a forbidden key that the conversion would drop in the %s', (_, data) => {
    const text = JSON.stringify(data).replace('{', '{"ignored":{"__proto__":1},');
    expect(readFile(text, small)).toBe('invalid');
  });

  it('AC8 converts the dump of the old keys', () => {
    const result = incoming(
      dump({
        's.base': { finds: [{ n: 'Box', s: 'Shop', p: 40 }], csv: 'Box;9;50;;;ES;;' },
        cal: { mine: [{ id: 'm1', d: '2026-02-01', t: 'Salida' }] },
        news: { hidden: ['https://news.test/'] },
        meta: { expOv: { base: { name: 'Otra' } }, hiddenGames: ['lorcana'] },
      }),
    );
    expect(result.scope).toBe('all');
    expect(result.data['base'].findings).toHaveLength(1);
    expect(result.calendar?.mine.map(({ title }) => title)).toEqual(['Salida']);
    expect(result.news?.hidden).toEqual(['https://news.test/']);
    expect(result.expansionEdits).toEqual({ base: { name: 'Otra' } });
    expect(result.hiddenGames).toEqual(['lorcana']);
  });

  it('AC5 tells a newer or invalid dump', () => {
    expect(read(dump({}, { version: 2 }))).toBe('newer');
    expect(read(dump({}, { keys: 5 }))).toBe('invalid');
    expect(read(dump({ 's.base': 'x' }))).toBe('invalid');
    expect(read(dump({ 's.__proto__': {} }))).toBe('invalid');
  });

  it('AC8 reads a real export of the old app', () => {
    const result = readFile(JSON.stringify(exported), catalog);
    if (typeof result === 'string') throw new Error(result);
    expect(Object.keys(result.data)).toHaveLength(exported.exps.length);
    expect(result.games.map(({ id }) => id)).toEqual(['g-deseados']);
    const findings = Object.values(result.data).flatMap((expansion) => expansion.findings);
    expect(findings).toHaveLength(1020);
    expect(result.discarded).toEqual({ findings: 128, marks: 62 });
    expect(result.expansionEdits).toEqual({});
    expect(result.rates).toEqual({});
  });
});
