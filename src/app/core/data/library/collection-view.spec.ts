import { readExpansion, readGames } from '@core/data/catalog/catalog';
import { LIBRARY } from '@core/data/user/user-data';
import games from '../../../../../public/data/games.json';
import anniversary from '../../../../../public/data/30-aniversario.json';
import chaos from '../../../../../public/data/caos-creciente.json';
import delta from '../../../../../public/data/dominio-delta.json';
import balance from '../../../../../public/data/equilibrio-perfecto.json';
import fists from '../../../../../public/data/flowing-fists.json';
import ghosts from '../../../../../public/data/fuegos-fantasmales.json';
import gems from '../../../../../public/data/gem-pack.json';
import heroes from '../../../../../public/data/heroes-ascendentes.json';
import mega from '../../../../../public/data/megaevolucion.json';
import dark from '../../../../../public/data/oscuridad-absoluta.json';
import { groupExpansions, optionGroups } from './collection-view';
import { viewGames } from './library-view';

const collection = (id: string, isOwn = false) => ({
  id,
  gameId: 'g',
  name: id.toUpperCase(),
  logo: '',
  isOwn,
});
const item = (id: string, collectionId?: string) => ({ id, name: id, collectionId });
const game = {
  collections: [collection('mine', true), collection('old'), collection('new')],
  expansions: [
    item('a', 'mine'),
    item('b'),
    item('c', 'new'),
    item('d', 'old'),
    item('e', 'new'),
    item('f', 'gone'),
  ],
};
const shape = (groups: ReturnType<typeof groupExpansions>) =>
  groups.map(({ collection: found, expansions }) => [
    found?.id ?? null,
    ...expansions.map(({ id }) => id),
  ]);

describe('groupExpansions', () => {
  it('[coleccion-expansiones] AC2 puts the catalog ones first, then the loose ones, then the own ones', () => {
    expect(shape(groupExpansions(game))).toEqual([
      ['new', 'c', 'e'],
      ['old', 'd'],
      [null, 'b', 'f'],
      ['mine', 'a'],
    ]);
  });

  it('keeps a single group without collection when no expansion has one', () => {
    const loose = { ...game, expansions: [item('b'), item('f', 'gone')] };
    expect(shape(groupExpansions(loose))).toEqual([[null, 'b', 'f']]);
    expect(groupExpansions({ ...game, expansions: [] })).toEqual([]);
  });
});

describe('optionGroups', () => {
  it('[coleccion-expansiones] AC2 lists the expansions in the same order under each title', () => {
    expect(optionGroups(game, 'Others')).toEqual([
      { label: 'NEW', options: ['c', 'e'] },
      { label: 'OLD', options: ['d'] },
      { label: 'Others', options: ['b', 'f'] },
      { label: 'MINE', options: ['a'] },
    ]);
    expect(optionGroups(game, 'Others', 'Game').map(({ label }) => label)).toEqual([
      'Game · NEW',
      'Game · OLD',
      'Game · Others',
      'Game · MINE',
    ]);
  });

  it('has no title when no expansion has a collection', () => {
    const loose = { ...game, expansions: [item('b')] };
    expect(optionGroups(loose, 'Others')).toEqual([{ label: '', options: ['b'] }]);
  });

  it('[coleccion-expansiones] AC11 titles a game without collections with its own name', () => {
    const loose = { ...game, expansions: [item('b')] };
    expect(optionGroups(loose, 'Others', 'Game')).toEqual([{ label: 'Game', options: ['b'] }]);
  });
});

const FILES: Record<string, unknown> = {
  '30-aniversario.json': anniversary,
  'caos-creciente.json': chaos,
  'dominio-delta.json': delta,
  'equilibrio-perfecto.json': balance,
  'flowing-fists.json': fists,
  'fuegos-fantasmales.json': ghosts,
  'gem-pack.json': gems,
  'heroes-ascendentes.json': heroes,
  'megaevolucion.json': mega,
  'oscuridad-absoluta.json': dark,
};

describe('the published Pokémon catalog', () => {
  it('[coleccion-expansiones] AC2b groups eight expansions under Megaevolución and leaves two loose', () => {
    const listed = readGames(games) ?? [];
    const catalog = {
      games: listed.map(({ game: found }) => found),
      collections: listed.flatMap(({ collections }) => collections),
      expansions: listed.flatMap(({ game: found, files }) =>
        files.flatMap(
          ({ file, collectionId }) => readExpansion(FILES[file], found.id, collectionId) ?? [],
        ),
      ),
    };
    const groups = viewGames(catalog, LIBRARY.initial)
      .filter(({ id }) => id === 'pokemon')
      .flatMap(groupExpansions);
    expect(groups.map(({ collection: found }) => found?.name ?? null)).toEqual([
      'Megaevolución',
      null,
    ]);
    expect(groups[0].collection).toMatchObject({
      id: 'megaevolucion',
      logo: 'assets/expansiones/megaevolucion.webp',
      logoEn: 'assets/expansiones/megaevolucion-en.webp',
      isOwn: false,
    });
    const [grouped, loose] = groups.map(({ expansions }) => expansions.map(({ id }) => id).sort());
    expect(grouped).toEqual([
      'caos-creciente',
      'dominio-delta',
      'equilibrio-perfecto',
      'flowing-fists',
      'fuegos-fantasmales',
      'heroes-ascendentes',
      'megaevolucion',
      'oscuridad-absoluta',
    ]);
    expect(loose).toEqual(['30-aniversario', 'gem-pack']);
  });
});
