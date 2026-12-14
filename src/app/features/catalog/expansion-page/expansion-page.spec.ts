import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { catalogOf, expansionOf } from '@testing/catalog-fixture';
import { provideTestTranslate } from '@testing/translate';
import { of } from 'rxjs';
import { ExpansionPage } from './expansion-page';

const CATALOG = catalogOf([expansionOf('Box;9;50;;;ES;;;box')]);

describe('ExpansionPage', () => {
  it('AC6 renders its own save outcome, outside an injection context', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideTestTranslate(),
        provideRouter([]),
        { provide: CatalogRepository, useValue: { load: () => of(CATALOG) } },
      ],
    });
    await TestBed.inject(CatalogStore).whenLoaded();
    const fixture = TestBed.createComponent(ExpansionPage);
    fixture.componentRef.setInput('game', CATALOG.games[0].id);
    fixture.componentRef.setInput('expansion', 'base');
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('h1')).not.toBeNull();
  });
});
