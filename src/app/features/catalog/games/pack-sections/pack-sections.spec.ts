import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CatalogExpansion, readExpansion } from '@core/data/catalog/catalog';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { LanguageService } from '@core/i18n/language.service';
import { catalogOf } from '@testing/catalog-fixture';
import { provideTestTranslate } from '@testing/translate';
import { of } from 'rxjs';
import { PackSections } from './pack-sections';

const LOGO = 'assets/expansiones/megaevolucion.webp';
const LOGO_EN = 'assets/expansiones/megaevolucion-en.webp';

const expansion = (id: string, date: string, collectionId?: string) =>
  readExpansion(
    { id, name: id, csv: '', finds: [], rel: [['EU', date]] },
    'pokemon',
    collectionId,
  ) as CatalogExpansion;

const MEGA = { id: 'mega', gameId: 'pokemon', name: 'Megaevolución', logo: LOGO, logoEn: LOGO_EN };

const render = async (collections: (typeof MEGA)[], language: 'es' | 'en' = 'es') => {
  localStorage.clear();
  const catalog = {
    ...catalogOf([
      expansion('Suelta', '2026-05-01'),
      expansion('Primera', '2026-01-01', 'mega'),
      expansion('Segunda', '2026-02-01', 'mega'),
    ]),
    collections,
  };
  TestBed.configureTestingModule({
    providers: [
      provideTestTranslate(),
      provideRouter([]),
      { provide: CatalogRepository, useValue: { load: () => of(catalog) } },
    ],
  });
  await TestBed.inject(LanguageService).use(language);
  const store = TestBed.inject(CatalogStore);
  await store.whenLoaded();
  const fixture = TestBed.createComponent(PackSections);
  fixture.componentRef.setInput('game', store.findGame('pokemon'));
  await fixture.whenStable();
  const element: HTMLElement = fixture.nativeElement;
  const headings = () => [...element.querySelectorAll('h3')];
  const outline = () =>
    [...element.querySelectorAll('h3, li b')].map(
      (node) => node.querySelector('img')?.alt ?? node.textContent?.trim(),
    );
  return { fixture, element, headings, outline };
};

describe('PackSections', () => {
  afterEach(() => localStorage.clear());

  it('[coleccion-expansiones] AC1 AC2 puts the packs under the logo of their collection, then the rest', async () => {
    const { headings, outline } = await render([MEGA]);
    expect(outline()).toEqual([
      'Megaevolución',
      'Segunda',
      'Primera',
      'Otras expansiones',
      'Suelta',
    ]);
    const image = headings()[0].querySelector('img');
    expect(image?.getAttribute('src')).toBe(LOGO);
  });

  it('[coleccion-expansiones] AC3 shows the list without headings when there are no collections', async () => {
    const { headings, outline } = await render([]);
    expect(headings()).toHaveLength(0);
    expect(outline()).toEqual(['Suelta', 'Segunda', 'Primera']);
  });

  it('[coleccion-expansiones] AC8 writes the name of a collection without a logo', async () => {
    const { headings } = await render([{ ...MEGA, logo: '', logoEn: '' }]);
    expect(headings()[0].querySelector('img')).toBeNull();
    expect(headings()[0].textContent?.trim()).toBe('Megaevolución');
  });

  it('[coleccion-expansiones] AC8 writes the name when the logo does not load', async () => {
    const { fixture, headings } = await render([{ ...MEGA, logoEn: '' }]);
    headings()[0].querySelector('img')?.dispatchEvent(new Event('error'));
    await fixture.whenStable();
    expect(headings()[0].querySelector('img')).toBeNull();
    expect(headings()[0].textContent?.trim()).toBe('Megaevolución');
  });

  it('[coleccion-expansiones] AC12 shows the English texts and logo', async () => {
    const { headings } = await render([MEGA], 'en');
    expect(headings()[0].querySelector('img')?.getAttribute('src')).toBe(LOGO_EN);
    expect(headings()[1].textContent?.trim()).toBe('Other expansions');
  });

  it('[coleccion-expansiones] AC1 gives loading priority only to the first pack of the page', async () => {
    const { element } = await render([MEGA]);
    const prior = [...element.querySelectorAll('img[fetchpriority="high"]')];
    expect(prior.map((image) => image.closest('a')?.querySelector('b')?.textContent)).toEqual([
      'Segunda',
    ]);
  });
});
