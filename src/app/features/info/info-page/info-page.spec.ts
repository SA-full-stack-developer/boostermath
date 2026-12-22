import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { DICTIONARIES } from '@core/i18n/dictionaries';
import { LanguageService } from '@core/i18n/language.service';
import { SitePageKey } from '@core/seo/site-pages';
import { catalogOf, expansionOf } from '@testing/catalog-fixture';
import { provideTestTranslate } from '@testing/translate';
import { of } from 'rxjs';
import { InfoPage } from './info-page';

const render = async (key: SitePageKey) => {
  const expansions = ['2026-01-02', '2026-03-04'].map((updated) => ({
    ...expansionOf(''),
    updated,
  }));
  TestBed.configureTestingModule({
    providers: [
      provideTestTranslate(),
      provideRouter([]),
      { provide: CatalogRepository, useValue: { load: () => of(catalogOf(expansions)) } },
    ],
  });
  const fixture = TestBed.createComponent(InfoPage);
  fixture.componentRef.setInput('key', key);
  await fixture.whenStable();
  const data = (): Record<string, string>[] => {
    const script = document.head.querySelector('script[type="application/ld+json"]');
    return JSON.parse(script?.textContent ?? '{}')['@graph'] ?? [];
  };
  return { fixture, element: fixture.nativeElement as HTMLElement, data };
};

describe('InfoPage', () => {
  afterEach(() => localStorage.clear());

  it.each([
    ['about', ['Organization']],
    ['methodology', ['Dataset']],
    ['faq', []],
  ] as const)('declares the structured data of the %s page', async (key, types) => {
    const { data } = await render(key);
    expect(data().map((node) => node['@type'])).toEqual(types);
  });

  it('dates the dataset with the newest change of the catalog, not with the page', async () => {
    const { data, element } = await render('methodology');
    expect(data()[0]['dateModified']).toBe('2026-03-04');
    expect(element.querySelector('time[data-updated]')?.getAttribute('datetime')).not.toBe(
      '2026-03-04',
    );
  });

  it('AC18 names the related pages in the chosen language', async () => {
    const { fixture, element } = await render('faq');
    const links = () =>
      [...(element.querySelector('h2:last-of-type + ul')?.querySelectorAll('li a') ?? [])].map(
        (link) => link.textContent?.trim(),
      );
    const namesIn = (language: 'es' | 'en') => {
      const { glossary, methodology } = DICTIONARIES[language].common.footer;
      return [glossary, methodology];
    };
    expect(links()).toEqual(namesIn('es'));

    TestBed.inject(LanguageService).use('en');
    await fixture.whenStable();
    expect(links()).toEqual(namesIn('en'));
  });

  it.each(['faq', 'glossary'] as const)(
    '5c-7 indexes every heading of the %s page in order, in both languages',
    async (key) => {
      const { fixture, element } = await render(key);
      const index = () =>
        [...element.querySelectorAll('nav a')].map((link) => link.textContent?.trim());
      const headings = () =>
        [...element.querySelectorAll('h2[id]')].map((heading) => heading.textContent?.trim());
      expect(index()).toEqual(DICTIONARIES.es.pages[key].sections.map(({ heading }) => heading));
      expect(index()).toEqual(headings());

      TestBed.inject(LanguageService).use('en');
      await fixture.whenStable();
      expect(index()).toEqual(DICTIONARIES.en.pages[key].sections.map(({ heading }) => heading));
      expect(index()).toEqual(headings());
    },
  );

  it('5c-8 gives each indexed heading the id its link points to, from the Spanish title', async () => {
    const { fixture, element } = await render('faq');
    const ids = () => [...element.querySelectorAll('h2[id]')].map((heading) => heading.id);
    const targets = () =>
      [...element.querySelectorAll('nav a')].map(
        (link) => link.getAttribute('href')?.split('#')[1],
      );
    const spanish = ids();

    expect(spanish.length).toBe(DICTIONARIES.es.pages.faq.sections.length);
    expect(new Set(spanish).size).toBe(spanish.length);
    expect(targets()).toEqual(spanish);

    TestBed.inject(LanguageService).use('en');
    await fixture.whenStable();
    expect(ids()).toEqual(spanish);
  });

  it.each(['about', 'methodology', 'privacy', 'legal', 'cookies', 'terms'] as const)(
    '5c-9 leaves the %s page without index or heading ids',
    async (key) => {
      const { element } = await render(key);
      expect(element.querySelector('nav')).toBeNull();
      expect(element.querySelector('[id]')).toBeNull();
    },
  );
});
