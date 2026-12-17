import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { catalogOf } from '@testing/catalog-fixture';
import { provideTestTranslate } from '@testing/translate';
import { NEVER, of } from 'rxjs';
import { SiteHeader } from './site-header';

const GAME = { icon: '', image: '' };
const POKEMON = { id: 'pokemon', name: 'Pokémon', ...GAME };
const MAGIC = { id: 'magic', name: 'Magic', ...GAME };

describe('SiteHeader', () => {
  beforeEach(() => vi.stubGlobal('matchMedia', () => new EventTarget()));
  afterEach(() => vi.unstubAllGlobals());

  const start = async (url: string, games: (typeof POKEMON)[] = [POKEMON, MAGIC]) => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', children: [] }]),
        provideTestTranslate(),
        { provide: CatalogRepository, useValue: { load: () => of(catalogOf([], games)) } },
      ],
    });
    await TestBed.inject(Router).navigateByUrl(url);
    const fixture = TestBed.createComponent(SiteHeader);
    await fixture.whenStable();
    return fixture.componentInstance;
  };

  it.each([
    { url: '/juegos/pokemon', section: 'games' },
    { url: '/juegos/pokemon/base?x=1', section: 'games' },
    { url: '/calendar', section: 'more' },
    { url: '/news', section: 'more' },
    { url: '/data', section: 'more' },
    { url: '/wishlist', section: null },
    { url: '/', section: null },
  ])('AC9 puts $url in the section $section', async ({ url, section }) => {
    const header = await start(url);
    expect(header.section()).toBe(section);
  });

  it('P1 offers a panel with every game and marks the current one', async () => {
    const header = await start('/juegos/magic');
    expect(header.gameTab()).toMatchObject({ kind: 'panel', games: [POKEMON, MAGIC] });
    expect(header.gameTab()).toHaveProperty('current.name', 'Magic');
  });

  it('P1 has no current game outside a game', async () => {
    const header = await start('/wishlist');
    expect(header.gameTab()).toHaveProperty('current', undefined);
  });

  it('P1 links straight to the only game', async () => {
    const header = await start('/', [POKEMON]);
    expect(header.gameTab()).toEqual({ kind: 'link', game: expect.objectContaining(POKEMON) });
  });

  it('M3 drops the tab when the catalog loaded without games', async () => {
    const header = await start('/', []);
    expect(header.gameTab()).toBeNull();
  });

  it('P1 keeps the tab while the catalog is still loading', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideTestTranslate(),
        { provide: CatalogRepository, useValue: { load: () => NEVER } },
      ],
    });
    const fixture = TestBed.createComponent(SiteHeader);
    fixture.detectChanges();
    expect(fixture.componentInstance.gameTab()).toMatchObject({ kind: 'panel', games: [] });
  });
});
