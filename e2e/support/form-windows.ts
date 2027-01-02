import { Page } from '@playwright/test';
import { CATALOG_PAGE, ETB, open } from './backup';
import { flipCard } from './card';
import { button } from './own-list';

export type Language = 'es' | 'en';

const OWN_LIBRARY = {
  games: [{ id: 'mio', name: 'Mi juego', icon: '🔥', image: '' }],
  gameEdits: {},
  hiddenGames: [],
  expansions: [
    {
      id: 'uno',
      gameId: 'mio',
      name: 'Uno',
      query: 'Uno',
      series: '',
      logo: '',
      releases: [],
      ideal: 6,
      max: 7.5,
      rates: {},
    },
  ],
  expansionEdits: {},
  game: '',
  expansion: '',
  lastExpansions: {},
  recentExpansions: [],
};

export const WINDOWS = {
  game: {
    open: async (page: Page, language: Language) => {
      await open(page, '/');
      await button(page, language === 'es' ? 'Nuevo juego' : 'New game').click();
    },
    groups: { es: ['Icono', 'Imagen'], en: ['Icon', 'Image'] },
  },
  expansion: {
    open: async (page: Page, language: Language) => {
      await page.addInitScript((data) => {
        localStorage.setItem('boostermath.v2.library', JSON.stringify({ v: 1, data }));
      }, OWN_LIBRARY);
      await open(page, '/juegos/mio/uno/');
      await button(page, language === 'es' ? 'Editar expansión' : 'Edit expansion').click();
    },
    groups: {
      es: ['Fechas de salida', 'Imagen'],
      en: ['Release dates', 'Image'],
    },
  },
  product: {
    open: async (page: Page, language: Language) => {
      await open(page, CATALOG_PAGE);
      await button(page, language === 'es' ? 'Añadir producto' : 'Add product').click();
    },
    groups: {
      es: ['Foto'],
      en: ['Photo'],
    },
  },
  news: {
    open: async (page: Page, language: Language) => {
      await open(page, '/news');
      await button(page, language === 'es' ? 'Añadir' : 'Add').click();
    },
    groups: { es: ['Web'], en: ['Site'] },
  },
  calendar: {
    open: async (page: Page, language: Language) => {
      await open(page, '/calendar');
      await button(page, language === 'es' ? 'Añadir' : 'Add').click();
    },
    groups: { es: ['Entrada', 'Aspecto'], en: ['Entry', 'Look'] },
  },
  copy: {
    open: async (page: Page, language: Language) => {
      await open(page, CATALOG_PAGE);
      await flipCard(page, ETB);
      await button(page, `${language === 'es' ? 'Copiar a…' : 'Copy to…'} ${ETB}`).click();
    },
    groups: { es: ['Destino'], en: ['Destination'] },
  },
} as const;
