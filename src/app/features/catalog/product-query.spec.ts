import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  DEFAULT_FILTER,
  ListKind,
  ProductFacts,
  productFacts,
} from '@core/data/product/product-filter';
import { LanguageService } from '@core/i18n/language.service';
import { injectProductQuery } from './product-query';
import { ListFilters } from './list-filters';

const SETTINGS = { ideal: 6, max: 8, rates: {} };
const facts = (name: string, change: Partial<ProductFacts> = {}) => ({
  ...productFacts(
    {
      name,
      packs: 10,
      pvp: null,
      extras: [],
      language: 'ES',
      hasExtras: false,
      date: '',
      priority: null,
      isFavorite: false,
      isWished: false,
      isObtained: false,
    },
    [],
    SETTINGS,
  ),
  ...change,
});
const ITEMS = [facts('Beta'), facts('Alpha', { language: 'EN' }), facts('Gamma', { packs: 36 })];
const names = (rows: readonly ProductFacts[]) => rows.map(({ name }) => name);

describe('injectProductQuery', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  const setup = (lists: ListKind = 'favorite') => {
    const kind = signal<ListKind>(lists);
    const items = signal(ITEMS);
    const list = signal('one');
    TestBed.configureTestingModule({
      providers: [{ provide: LanguageService, useValue: { language: signal('es') } }],
    });
    const query = TestBed.runInInjectionContext(() =>
      injectProductQuery(kind, items, () => list()),
    );
    return { kind, items, list, query, filters: TestBed.inject(ListFilters) };
  };

  it('offers the options of the facts and starts inactive', () => {
    const { query } = setup();
    expect(query.options().languages).toEqual(['ES', 'EN']);
    expect(query.options().packs).toEqual([10, 36]);
    expect(query.activeCount()).toBe(0);
    expect(query.isActive()).toBe(false);
  });

  it('toggles a value in and out of its group', () => {
    const { query, filters } = setup();
    query.toggle('languages', 'EN');
    expect(filters.of('favorite').languages).toEqual(['EN']);
    expect(query.activeCount()).toBe(1);
    expect(query.isActive()).toBe(true);
    query.toggle('languages', 'ES');
    expect(filters.of('favorite').languages).toEqual(['EN', 'ES']);
    query.toggle('languages', 'EN');
    expect(filters.of('favorite').languages).toEqual(['ES']);
  });

  it('toggles numbers in the packs group and leaves the other groups alone', () => {
    const { query, filters } = setup();
    query.toggle('statuses', 'favorite');
    query.toggle('packs', 36);
    expect(filters.of('favorite').packs).toEqual([36]);
    expect(filters.of('favorite').statuses).toEqual(['favorite']);
  });

  it('saves the sort without touching the groups', () => {
    const { query, filters } = setup();
    query.toggle('languages', 'EN');
    query.setSort('name');
    expect(filters.of('favorite')).toEqual({ ...DEFAULT_FILTER, sort: 'name', languages: ['EN'] });
  });

  it('keeps the filter of each list apart', () => {
    const { query, kind, filters } = setup();
    query.toggle('languages', 'EN');
    kind.set('wished');
    expect(query.activeCount()).toBe(0);
    expect(filters.of('favorite').languages).toEqual(['EN']);
  });

  it('ignores a saved choice that no product offers any more', () => {
    const { query, items } = setup();
    query.toggle('languages', 'EN');
    items.set([facts('Beta')]);
    expect(query.filter().languages).toEqual([]);
    expect(query.activeCount()).toBe(0);
  });

  it('refines the rows by the search text and the filter', () => {
    const { query } = setup();
    query.search.set('  ');
    expect(names(query.refine(ITEMS, (item) => item))).toEqual(['Beta', 'Alpha', 'Gamma']);
    query.search.set('ga');
    expect(names(query.refine(ITEMS, (item) => item))).toEqual(['Gamma']);
    query.search.set('');
    query.toggle('languages', 'EN');
    expect(names(query.refine(ITEMS, (item) => item))).toEqual(['Alpha']);
  });

  it('sorts the rows with the saved sort', () => {
    const { query } = setup();
    query.setSort('name');
    expect(names(query.refine(ITEMS, (item) => item))).toEqual(['Alpha', 'Beta', 'Gamma']);
  });

  it('is active with a search text alone, but not with blank spaces', () => {
    const { query } = setup();
    query.search.set('  ');
    expect(query.isActive()).toBe(false);
    query.search.set('al');
    expect(query.isActive()).toBe(true);
  });

  it('clears the search and the groups but keeps the sort', () => {
    const { query, filters } = setup();
    query.setSort('name');
    query.toggle('languages', 'EN');
    query.toggle('packs', 36);
    query.search.set('al');
    query.clear();
    expect(query.search()).toBe('');
    expect(filters.of('favorite')).toEqual({ ...DEFAULT_FILTER, sort: 'name' });
    expect(query.isActive()).toBe(false);
  });

  it('empties the search when the list changes', () => {
    const { query, list } = setup();
    query.search.set('al');
    list.set('two');
    expect(query.search()).toBe('');
  });

  it('keeps the search when the list stays', () => {
    const { query, kind } = setup();
    query.search.set('al');
    kind.set('wished');
    expect(query.search()).toBe('al');
  });

  it('defaults the list to its kind', () => {
    const kind = signal<ListKind>('favorite');
    TestBed.configureTestingModule({
      providers: [{ provide: LanguageService, useValue: { language: signal('es') } }],
    });
    const query = TestBed.runInInjectionContext(() => injectProductQuery(kind, () => ITEMS));
    query.search.set('al');
    kind.set('wished');
    expect(query.search()).toBe('');
  });
});
