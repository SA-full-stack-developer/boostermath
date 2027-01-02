import { CatalogExpansion, readExpansion } from '@core/data/catalog/catalog';

const POKEMON = { id: 'pokemon', name: 'Pokémon', icon: '', image: '' };

export const expansionOf = (csv: string, finds: unknown[] = []) =>
  readExpansion({ id: 'base', name: 'Base', rev: 1, csv, finds }, 'pokemon') as CatalogExpansion;

export const catalogOf = (expansions: CatalogExpansion[] = [], games = [POKEMON]) => ({
  games,
  collections: [],
  expansions,
  calendar: [],
  news: [],
  missing: [],
  hasGames: true,
  hasAllExpansions: true,
});
