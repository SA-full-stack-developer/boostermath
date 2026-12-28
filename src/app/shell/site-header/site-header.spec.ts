import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { catalogOf } from '@testing/catalog-fixture';
import { provideTestTranslate } from '@testing/translate';
import { of } from 'rxjs';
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
    { url: '/juegos/pokemon/base', section: null },
    { url: '/calendar', section: 'more' },
    { url: '/news', section: 'more' },
    { url: '/data', section: 'more' },
    { url: '/wishlist', section: null },
    { url: '/', section: null },
  ])('AC9 puts $url in the section $section', async ({ url, section }) => {
    const header = await start(url);
    expect(header.section()).toBe(section);
  });

  it('offers no games tab, only the home through the brand', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideTestTranslate()] });
    const fixture = TestBed.createComponent(SiteHeader);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    expect(element.querySelector('[aria-controls="panel-games"]')).toBeNull();
    expect(element.querySelector('a[href^="/juegos"]')).toBeNull();
  });
});
