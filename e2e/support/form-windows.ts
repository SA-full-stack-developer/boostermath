import { Page } from '@playwright/test';
import { CATALOG_PAGE, ETB, open } from './backup';
import { flipCard } from './card';
import { button } from './own-list';

export type Language = 'es' | 'en';

export const WINDOWS = {
  game: {
    open: async (page: Page, language: Language) => {
      await open(page, '/');
      await button(page, language === 'es' ? 'Nuevo juego' : 'New game').click();
    },
    groups: { es: ['Juego', 'Icono e imagen'], en: ['Game', 'Icon and image'] },
  },
  expansion: {
    open: async (page: Page, language: Language) => {
      await open(page, CATALOG_PAGE);
      await button(page, language === 'es' ? 'Editar expansión' : 'Edit expansion').click();
    },
    groups: {
      es: ['Expansión', 'Fechas de salida', 'Imagen'],
      en: ['Expansion', 'Release dates', 'Image'],
    },
  },
  product: {
    open: async (page: Page, language: Language) => {
      await open(page, CATALOG_PAGE);
      await button(page, language === 'es' ? 'Añadir producto' : 'Add product').click();
    },
    groups: {
      es: ['Producto', 'Precio', 'Detalles', 'Extras', 'Vista previa de la carta'],
      en: ['Product', 'Price', 'Details', 'Extras', 'Card preview'],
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
