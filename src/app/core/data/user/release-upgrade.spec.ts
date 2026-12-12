import { TestBed } from '@angular/core/testing';
import { CatalogExpansion } from '@core/data/catalog/catalog';
import { addSeeds, viewExpansion } from '@core/data/library/expansion-view';
import { ProductFields } from '@core/data/product/product';
import { PUBLISHED_RATES, effectiveRates } from '@core/data/rates/rates';
import { ExpansionData } from './user-data';
import { UserDataRepository } from './user-data.repository';

const fields = (change: Partial<ProductFields> = {}) => ({
  name: 'Box',
  packs: 9,
  pvp: { amount: 50, currency: 'EUR' },
  extras: [],
  origin: '',
  language: 'ES',
  date: '2026-01-01',
  image: '',
  ...change,
});
const product = (id: string, change: Partial<ProductFields> = {}) => ({
  ...fields(change),
  id,
  hasExtras: true,
  asset: '',
});
const shopFinding = (productId: string, shop: string) => ({
  productId,
  shop,
  price: 40,
  url: `https://${shop}.test/${productId}`,
  isAvailable: true,
  language: 'ES',
  notes: '',
  history: [],
});
const release = (change: Partial<CatalogExpansion> = {}) => ({
  id: 'a',
  gameId: 'g',
  name: 'A',
  query: 'A',
  series: '',
  logo: '',
  releases: [],
  ideal: 6,
  max: 7.5,
  rates: { JPY: 180, CNY: 7 },
  revision: 1,
  ratesNote: '',
  products: [product('a/box')],
  findings: [shopFinding('a/box', 'catalog')],
  ...change,
});

const SAVED_BY_THE_FIRST_RELEASE = JSON.stringify({
  v: 1,
  data: {
    seedRevision: 1,
    seedKeys: [JSON.stringify(['a/box', 'catalog', 'https://catalog.test/a/box'])],
    findings: [shopFinding('a/box', 'catalog'), shopFinding('a/box', 'mine')],
    products: { 'a/box': { isFavorite: true, notes: 'my note' } },
    rates: { JPY: 150 },
    ideal: 5,
  },
});
const KEY = 'boostermath.v2.expansion.a';
const RATES_KEY = 'boostermath.v2.rates';
const viewSaved = (next: CatalogExpansion, data: ExpansionData) =>
  viewExpansion(next, data, effectiveRates(next.rates, [data.rates], {}, PUBLISHED_RATES));

describe('a new release of the site', () => {
  beforeEach(() => localStorage.setItem(KEY, SAVED_BY_THE_FIRST_RELEASE));
  afterEach(() => localStorage.clear());

  it('reads what an earlier release saved, without rewriting it', () => {
    const saved = TestBed.inject(UserDataRepository).expansion('a');
    expect(saved.value().products['a/box']).toEqual({ isFavorite: true, notes: 'my note' });
    expect(saved.value().findings.map(({ shop }) => shop)).toEqual(['catalog', 'mine']);
    expect(localStorage.getItem(KEY)).toBe(SAVED_BY_THE_FIRST_RELEASE);
  });

  it('keeps every user change when the catalog adds a product and a finding', () => {
    const saved = TestBed.inject(UserDataRepository).expansion('a').value();
    const next = release({
      revision: 2,
      products: [product('a/box'), product('a/new-box', { name: 'New box' })],
      findings: [shopFinding('a/box', 'catalog'), shopFinding('a/new-box', 'catalog')],
    });
    const view = viewSaved(next, addSeeds(next, saved));
    expect(view.products.map(({ id }) => id)).toEqual(['a/box', 'a/new-box']);
    expect(view.products[0]).toMatchObject({ isFavorite: true, notes: 'my note' });
    expect(view.ideal).toBe(5);
    expect(view.rates).toMatchObject({ JPY: 150, CNY: 7 });
    expect(view.findings.map(({ productId, shop }) => `${productId}|${shop}`)).toEqual([
      'a/box|catalog',
      'a/box|mine',
      'a/new-box|catalog',
    ]);
  });

  it('does not bring back a catalog finding the user deleted', () => {
    const deleted = JSON.stringify({
      v: 1,
      data: {
        seedRevision: 1,
        seedKeys: [JSON.stringify(['a/box', 'catalog', 'https://catalog.test/a/box'])],
        findings: [],
        products: {},
        rates: {},
      },
    });
    localStorage.setItem(KEY, deleted);
    const saved = TestBed.inject(UserDataRepository).expansion('a').value();
    const next = release({ revision: 2 });
    expect(viewSaved(next, addSeeds(next, saved)).findings).toEqual([]);
  });

  it('reads the rates of the app from their own key', () => {
    localStorage.setItem(RATES_KEY, '{"v":1,"data":{"edits":{"CNY":7.6}}}');
    expect(TestBed.inject(UserDataRepository).rates.value()).toEqual({ edits: { CNY: 7.6 } });
  });

  it('does not overwrite the rates that a later release saved', () => {
    const newer = '{"v":2,"data":{"edits":{"CNY":7.6}}}';
    localStorage.setItem(RATES_KEY, newer);
    const rates = TestBed.inject(UserDataRepository).rates;
    expect(rates.block()).toBe('newer');
    expect(rates.value()).toEqual({ edits: {} });
    expect(rates.save({ edits: { CNY: 8 } })).toBe('blocked');
    expect(localStorage.getItem(RATES_KEY)).toBe(newer);
  });

  it('keeps the data untouched when the catalog drops a product', () => {
    const repository = TestBed.inject(UserDataRepository);
    const saved = repository.expansion('a').value();
    const next = release({ revision: 2, products: [], findings: [] });
    expect(viewSaved(next, saved).products).toEqual([]);
    expect(localStorage.getItem(KEY)).toBe(SAVED_BY_THE_FIRST_RELEASE);
    expect(repository.expansion('a').value().products['a/box']).toBeDefined();
  });
});
