import { Page, expect } from '@playwright/test';
import { NEWS_KEY, openSeeded } from './backup';
import { chooseGame } from './home';
import { dialog } from './own-list';
import { BARE_GAME, library } from './packs';

const opensDialog = (name: string) => (page: Page) =>
  expect(dialog(page)).toHaveAccessibleName(name);

const marks = (name: string, path: string, message: string, step: string) => ({
  name,
  open: (page: Page) => openSeeded(page, path, {}),
  message,
  firstStep: step,
  role: 'link' as const,
  action: 'Elegir una expansión',
  expectDone: (page: Page) => expect(page).toHaveURL(/localhost:\d+\/$/),
});

const bareGame = {
  message: 'Este juego todavía no tiene expansiones.',
  firstStep: 'Añade una expansión con su nombre y su logo.',
  role: 'button' as const,
  action: 'Añadir la primera expansión',
  expectDone: opensDialog('Nueva expansión'),
};

export const EMPTY_SCREENS = [
  marks('favorites', '/favorites', 'No tienes favoritos.', 'Elige un juego y abre una expansión.'),
  marks(
    'wishlist',
    '/wishlist',
    'No tienes productos en la wishlist.',
    'Elige un juego y abre una expansión.',
  ),
  marks(
    'obtained',
    '/obtained',
    'Todavía no tienes productos obtenidos.',
    'Elige un juego y abre una expansión.',
  ),
  {
    name: 'game without expansions',
    open: (page: Page) => openSeeded(page, '/juegos/vacio/', library()),
    ...bareGame,
  },
  {
    name: 'home with a game without expansions',
    open: async (page: Page) => {
      await openSeeded(page, '/', library());
      await chooseGame(page, BARE_GAME);
    },
    ...bareGame,
  },
  {
    name: 'expansion without products',
    open: (page: Page) => openSeeded(page, '/juegos/mio/propia/', library()),
    message: 'Esta expansión todavía no tiene productos.',
    firstStep: 'Añade un producto con su número de sobres.',
    role: 'button' as const,
    action: 'Añadir el primer producto',
    expectDone: opensDialog('Nuevo producto'),
  },
  {
    name: 'home without games',
    open: (page: Page) =>
      openSeeded(page, '/', library({ games: [], expansions: [], hiddenGames: ['pokemon'] })),
    message: 'No hay ningún juego en la lista.',
    firstStep: 'Crea un juego con el botón «Nuevo juego».',
    role: 'button' as const,
    action: 'Nuevo juego',
    expectDone: opensDialog('Nuevo juego'),
  },
  {
    name: 'news without webs',
    open: async (page: Page) => {
      await page.route('**/data/noticias.json', (route) => route.fulfill({ json: [] }));
      await openSeeded(page, '/news', { [NEWS_KEY]: { mine: [], hidden: [] } });
    },
    message: 'No hay ninguna web en la lista.',
    firstStep: 'Copia el enlace de una web de noticias.',
    role: 'button' as const,
    action: 'Añadir una web',
    expectDone: (page: Page) =>
      expect(page.getByRole('textbox', { name: 'Enlace', exact: true })).toBeFocused(),
  },
];
