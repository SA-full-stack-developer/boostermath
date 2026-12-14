import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { Announcer } from '@shared/services/announcer/announcer';
import { catalogOf } from '@testing/catalog-fixture';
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
});
