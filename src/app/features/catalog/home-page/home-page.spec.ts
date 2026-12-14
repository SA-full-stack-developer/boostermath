import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { HOME_UPDATED } from '@core/seo/site-pages';
import { Announcer } from '@shared/services/announcer/announcer';
import { catalogOf, expansionOf } from '@testing/catalog-fixture';
import { provideTestTranslate } from '@testing/translate';
import { of } from 'rxjs';
import { CatalogEditor } from '../catalog-editor';
import { HomePage } from './home-page';

describe('HomePage', () => {
  it('AC6 announces the restored games', async () => {
    const editor = { hiddenGames: signal(['pokemon']), showHiddenGames: () => 'saved' };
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
    (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('button')[1].click();
    expect(announce).toHaveBeenCalledExactlyOnceWith('restored');
  });

  it('AC11 dates the home with the newest change, its own or of the catalog', async () => {
    const dates = [`${HOME_UPDATED.slice(0, 4)}-01-01`, '2999-01-02'];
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
    expect(time?.getAttribute('datetime')).toBe('2999-01-02');
    const data: Record<string, string>[] = JSON.parse(
      document.head.querySelector('script[type="application/ld+json"]')?.textContent ?? '{}',
    )['@graph'];
    expect(data.map((node) => node['@type'])).toEqual([
      'WebSite',
      'WebApplication',
      'Organization',
      'Dataset',
    ]);
    expect(data[3]['dateModified']).toBe('2999-01-02');
  });
});
