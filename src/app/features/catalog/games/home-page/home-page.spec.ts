import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { HOME_UPDATED } from '@core/seo/site-pages';
import { Announcer } from '@shared/services/announcer/announcer';
import { catalogOf, expansionOf } from '@testing/catalog-fixture';
import { provideTestTranslate } from '@testing/translate';
import { NEVER, of } from 'rxjs';
import { CatalogEditor } from '../../shared/catalog-editor';
import { HomePage } from './home-page';

describe('HomePage', () => {
  it('AC6 announces the restored games', async () => {
    const editor = {
      canRemoveGame: signal(false),
      hiddenGames: signal(['pokemon']),
      showHiddenGames: () => 'saved',
    };
    TestBed.configureTestingModule({
      providers: [
        provideTestTranslate(),
        provideRouter([]),
        { provide: CatalogRepository, useValue: { load: () => of(catalogOf()) } },
        { provide: CatalogEditor, useValue: editor },
      ],
    });
    const announce = vi.spyOn(TestBed.inject(Announcer), 'announce');
    const fixture = TestBed.createComponent(HomePage);
    await fixture.whenStable();
    [...(fixture.nativeElement as HTMLElement).querySelectorAll('button')]
      .find((button) => button.textContent?.includes('Mostrar juegos ocultos'))
      ?.click();
    expect(announce).toHaveBeenCalledExactlyOnceWith('restored');
  });

  const render = (load: () => unknown) => {
    TestBed.configureTestingModule({
      providers: [
        provideTestTranslate(),
        provideRouter([]),
        { provide: CatalogRepository, useValue: { load } },
      ],
    });
    const fixture = TestBed.createComponent(HomePage);
    const element: HTMLElement = fixture.nativeElement;
    return { fixture, element };
  };

  it.each([
    { state: 'is loading', load: () => NEVER, isShown: false },
    {
      state: 'has failed',
      load: () => of({ ...catalogOf([], []), hasGames: false }),
      isShown: false,
    },
    { state: 'has no games', load: () => of(catalogOf([], [])), isShown: true },
  ])('4a-9 offers the empty pack only when the catalog $state: $isShown', async (row) => {
    const { fixture, element } = render(row.load);
    for (let turn = 0; turn < 3; turn++) {
      fixture.detectChanges();
      await new Promise((done) => setTimeout(done));
    }
    expect(element.textContent?.includes('Sobre vacío')).toBe(row.isShown);
  });

  it('4a-11 asks first for the image of the first pack only', async () => {
    const expansions = ['one', 'two'].map((id) => ({ ...expansionOf(''), id }));
    const { fixture, element } = render(() => of(catalogOf(expansions)));
    await fixture.whenStable();
    const packs = [...element.querySelectorAll('img[src="/booster.webp"]')];
    expect(packs.map((pack) => pack.getAttribute('fetchpriority'))).toEqual(['high', null]);
  });

  it.each([
    ['of the catalog', '2999-01-02', '2999-01-02'],
    ['its own', '2000-01-02', HOME_UPDATED],
  ])('AC11 dates the home with the newest change, %s', async (_, newest, shown) => {
    const dates = ['2000-01-01', newest];
    const expansions = dates.map((updated) => ({ ...expansionOf(''), updated }));
    TestBed.configureTestingModule({
      providers: [
        provideTestTranslate(),
        provideRouter([]),
        { provide: CatalogRepository, useValue: { load: () => of(catalogOf(expansions)) } },
      ],
    });
    const fixture = TestBed.createComponent(HomePage);
    await fixture.whenStable();
    const time = (fixture.nativeElement as HTMLElement).querySelector('time[data-updated]');
    expect(time?.getAttribute('datetime')).toBe(shown);
    const data: Record<string, string>[] = JSON.parse(
      document.head.querySelector('script[type="application/ld+json"]')?.textContent ?? '{}',
    )['@graph'];
    expect(data.map((node) => node['@type'])).toEqual([
      'WebSite',
      'WebApplication',
      'Organization',
      'Dataset',
    ]);
    expect(data[3]['dateModified']).toBe(newest);
  });
});
