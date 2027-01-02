import { LIBRARY_KEY, SEED } from './backup';

export const FIRST = '30.º Aniversario';
export const FIRST_SHOWN = 'Puños Fluidos';
export const FIRST_FULL = 'Celebración 30.º Aniversario (30th Celebration, 30C)';
export const WITHOUT_LOGO = 'Flowing Fists';
export const FIRST_ID = '30-aniversario';
export const FIRST_LOGO = '**/assets/expansiones/30-aniversario.webp';
export const OWN_GAME = 'Mi juego';
export const BARE_GAME = 'Juego vacío';
export const OWN_EXPANSION = 'Mi expansión';
export const LONG_GAME = 'Colección interminable de cromos';
const LONG_EXPANSION = 'Supercalifragilisticoespialidoso de Aniversario';

const game = (id: string, name: string) => ({ id, name, icon: '🔥', image: '' });
const expansion = (id: string, gameId: string, name: string) => ({
  id,
  gameId,
  name,
  query: id,
  series: '',
  logo: '',
  releases: [],
  ideal: 6,
  max: 7.5,
  rates: {},
});

export const library = (overrides: object = {}) => ({
  [LIBRARY_KEY]: {
    ...SEED[LIBRARY_KEY],
    games: [game('mio', OWN_GAME), game('vacio', BARE_GAME)],
    expansions: [expansion('propia', 'mio', OWN_EXPANSION)],
    expansionEdits: {},
    ...overrides,
  },
});

export const LONG_LIBRARY = library({
  games: [game('mio', LONG_GAME)],
  expansions: [expansion('propia', 'mio', LONG_EXPANSION)],
});
