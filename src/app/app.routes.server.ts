import { inject } from '@angular/core';
import { PrerenderFallback, RenderMode, ServerRoute } from '@angular/ssr';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { MARK_VIEWS } from '@core/data/product/marks';
import { SITE_PAGES } from '@core/seo/site-pages';
import { firstValueFrom } from 'rxjs';

const readCatalog = async () => {
  const catalog = await firstValueFrom(inject(CatalogRepository).load());
  if (catalog.missing.length) {
    throw new Error(`The catalog has wrong files: ${catalog.missing.join(', ')}`);
  }
  return catalog;
};

export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  {
    path: 'juegos/:game',
    renderMode: RenderMode.Prerender,
    fallback: PrerenderFallback.Client,
    getPrerenderParams: async () => (await readCatalog()).games.map(({ id }) => ({ game: id })),
  },
  {
    path: 'juegos/:game/:expansion',
    renderMode: RenderMode.Prerender,
    fallback: PrerenderFallback.Client,
    getPrerenderParams: async () =>
      (await readCatalog()).expansions.map(({ id, gameId }) => ({ game: gameId, expansion: id })),
  },
  ...SITE_PAGES.map(({ path }) => ({ path, renderMode: RenderMode.Prerender as const })),
  ...MARK_VIEWS.map(({ path }) => ({ path, renderMode: RenderMode.Client as const })),
  { path: 'calendar', renderMode: RenderMode.Client },
  { path: 'news', renderMode: RenderMode.Client },
  { path: 'data', renderMode: RenderMode.Client },
  { path: 'tools', renderMode: RenderMode.Prerender },
  { path: '**', renderMode: RenderMode.Client },
];
