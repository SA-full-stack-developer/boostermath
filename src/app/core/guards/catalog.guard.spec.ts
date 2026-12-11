import { TestBed } from '@angular/core/testing';
import { Route, UrlSegment } from '@angular/router';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { StartupService } from '@core/startup/startup.service';
import { catalogGuard } from './catalog.guard';

type Snapshot = Parameters<typeof catalogGuard>[2];

interface World {
  hasFailed?: boolean;
  isPartial?: boolean;
  games?: Record<string, string[]>;
}

describe('catalogGuard', () => {
  const run = async (path: string[], { hasFailed, isPartial, games = {} }: World) => {
    const calls: string[] = [];
    let release!: () => void;
    const finished = new Promise<void>((resolve) => (release = resolve)).then(() =>
      calls.push('startup'),
    );
    TestBed.configureTestingModule({
      providers: [
        { provide: StartupService, useValue: { finished } },
        {
          provide: CatalogStore,
          useValue: {
            whenLoaded: async () => void calls.push('loaded'),
            hasFailed: () => !!hasFailed,
            isPartial: () => !!isPartial,
            findGame: (game: string) => (game in games ? { id: game } : undefined),
            findExpansion: (game: string, expansion: string) =>
              games[game]?.includes(expansion) ? { id: expansion } : undefined,
          },
        },
      ],
    });
    const segments = ['', ...path].map((part) => new UrlSegment(part, {}));
    const result = TestBed.runInInjectionContext(() =>
      catalogGuard({} as Route, segments, {} as Snapshot),
    );
    release();
    return { allowed: await result, calls };
  };

  it('waits for the startup before it waits for the catalog', async () => {
    const { calls } = await run(['pokemon'], { games: { pokemon: [] } });
    expect(calls).toEqual(['startup', 'loaded']);
  });

  it('lets everything through when the catalog failed to load', async () => {
    expect((await run(['nothing'], { hasFailed: true })).allowed).toBe(true);
  });

  it('refuses a game the catalog does not know', async () => {
    expect((await run(['nothing'], { games: { pokemon: [] } })).allowed).toBe(false);
  });

  it('allows a known game without an expansion', async () => {
    expect((await run(['pokemon'], { games: { pokemon: [] } })).allowed).toBe(true);
  });

  it('allows a known expansion of a known game', async () => {
    const world = { games: { pokemon: ['base'] } };
    expect((await run(['pokemon', 'base'], world)).allowed).toBe(true);
  });

  it('refuses an unknown expansion when the catalog is complete', async () => {
    const world = { games: { pokemon: ['base'] } };
    expect((await run(['pokemon', 'ghost'], world)).allowed).toBe(false);
  });

  it('allows an unknown expansion when the catalog is partial', async () => {
    const world = { isPartial: true, games: { pokemon: ['base'] } };
    expect((await run(['pokemon', 'ghost'], world)).allowed).toBe(true);
  });

  it('still refuses an unknown game when the catalog is partial', async () => {
    const world = { isPartial: true, games: { pokemon: ['base'] } };
    expect((await run(['nothing', 'base'], world)).allowed).toBe(false);
  });
});
