import { CatalogExpansion } from '@core/data/catalog/catalog';
import { addSeeds, viewExpansion } from './expansion-view';
import { Finding } from '@core/data/finding/finding';
import { ProductFields } from '@core/data/product/product';
import { ExpansionData } from '@core/data/user/user-data';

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
const finding = (productId: string, change: Partial<Finding> = {}) => ({
  productId,
  shop: 'Shop',
  price: 40,
  url: `https://shop.test/${productId}`,
  isAvailable: true,
  language: 'ES',
  notes: '',
  history: [],
  ...change,
});
const expansion = (change: Partial<CatalogExpansion> = {}) => ({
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
  findings: [],
  ...change,
});
const RATES = { CNY: 8, JPY: 170, KRW: 1500, TWD: 37, HKD: 9 };
const data = (change: Partial<ExpansionData> = {}) => ({
  seedRevision: 1,
  seedKeys: [],
  findings: [],
  products: {},
  rates: {},
  ...change,
});

describe('viewExpansion', () => {
  it('shows the catalog when the user has nothing', () => {
    const view = viewExpansion(expansion(), data(), RATES);
    expect(view.products).toEqual([
      {
        ...product('a/box'),
        isFavorite: false,
        priority: null,
        isWished: false,
        isObtained: false,
        notes: '',
        photo: '',
      },
    ]);
    expect(view).toMatchObject({ ideal: 6, max: 7.5, rates: RATES });
  });

  const marks = { isFavorite: true, priority: 3, notes: 'mine', photo: 'data:image/png;base64,x' };

  it('AC3 keeps everything when the catalog renames a product', () => {
    const view = viewExpansion(
      expansion({ products: [product('a/box', { name: 'New name' })] }),
      data({ findings: [finding('a/box')], products: { 'a/box': marks } }),
      RATES,
    );
    expect(view.products).toMatchObject([{ name: 'New name', ...marks }]);
    expect(view.findings).toEqual([finding('a/box')]);
  });

  it('AC3 keeps everything when the user renames a product', () => {
    const view = viewExpansion(
      expansion(),
      data({
        findings: [finding('a/box')],
        products: { 'a/box': { ...marks, edits: { name: 'Mine' } } },
      }),
      RATES,
    );
    expect(view.products).toMatchObject([{ id: 'a/box', name: 'Mine', ...marks }]);
    expect(view.findings).toEqual([finding('a/box')]);
  });

  it('AC4 keeps the edited price and takes the new date', () => {
    const view = viewExpansion(
      expansion({
        products: [product('a/box', { pvp: { amount: 60, currency: 'EUR' }, date: '2026-12-31' })],
      }),
      data({ products: { 'a/box': { edits: { pvp: { amount: 45, currency: 'EUR' } } } } }),
      RATES,
    );
    expect(view.products).toMatchObject([
      { pvp: { amount: 45, currency: 'EUR' }, date: '2026-12-31' },
    ]);
  });

  it('keeps an erased price erased', () => {
    const view = viewExpansion(
      expansion(),
      data({ products: { 'a/box': { edits: { pvp: null } } } }),
      RATES,
    );
    expect(view.products[0].pvp).toBeNull();
  });

  it('AC9 takes the thresholds and extras of the user and the rates of the app', () => {
    const view = viewExpansion(
      expansion(),
      data({ ideal: 4, max: 5, rates: { JPY: 200 }, products: { 'a/box': { hasExtras: false } } }),
      RATES,
    );
    expect(view).toMatchObject({ ideal: 4, max: 5, rates: RATES });
    expect(view.products[0].hasExtras).toBe(false);
  });

  it('adds the own products at the end', () => {
    const view = viewExpansion(
      expansion(),
      data({
        findings: [finding('a/mine')],
        products: { 'a/mine': { own: fields({ name: 'Mine' }), isWished: true } },
      }),
      RATES,
    );
    expect(view.products.map(({ id }) => id)).toEqual(['a/box', 'a/mine']);
    expect(view.products[1]).toMatchObject({ name: 'Mine', isWished: true, hasExtras: true });
    expect(view.findings).toHaveLength(1);
  });

  it('shows once a product that is own and in the catalog', () => {
    const view = viewExpansion(
      expansion(),
      data({ products: { 'a/box': { own: fields({ name: 'Mine' }) } } }),
      RATES,
    );
    expect(view.products.map(({ id }) => id)).toEqual(['a/box']);
  });

  it('AC13 hides the data of a removed product and shows it again when it returns', () => {
    const saved = data({ findings: [finding('a/box')], products: { 'a/box': marks } });
    const without = viewExpansion(expansion({ products: [] }), saved, RATES);
    expect(without.products).toEqual([]);
    expect(without.findings).toEqual([]);
    const back = viewExpansion(expansion(), saved, RATES);
    expect(back.products).toMatchObject([marks]);
    expect(back.findings).toHaveLength(1);
  });
});

describe('addSeeds', () => {
  const seeded = (revision: number, ...findings: Finding[]) => expansion({ revision, findings });

  it('AC5 adds the new findings once and keeps those of the user', () => {
    const mine = finding('a/box', { shop: 'Mine' });
    const seed = finding('a/box');
    const once = addSeeds(seeded(2, seed), data({ findings: [mine] }));
    expect(once.findings).toEqual([mine, seed]);
    expect(once.seedRevision).toBe(2);
    expect(addSeeds(seeded(2, seed), once)).toEqual(once);
    expect(viewExpansion(seeded(2, seed), data({ findings: [mine] }), RATES).findings).toEqual([
      mine,
      seed,
    ]);
  });

  it('AC5 adds nothing without a new revision', () => {
    expect(addSeeds(seeded(1, finding('a/box')), data())).toEqual(data());
  });

  it('AC5 does not repeat a finding the user already has at another price', () => {
    const mine = finding('a/box', { price: 30 });
    expect(addSeeds(seeded(2, finding('a/box')), data({ findings: [mine] })).findings).toEqual([
      mine,
    ]);
  });

  it('AC5 does not bring back a deleted finding', () => {
    const seed = finding('a/box');
    const other = finding('a/box', { shop: 'Other' });
    const added = addSeeds(seeded(2, seed), data());
    const deleted = { ...added, findings: [] };
    expect(addSeeds(seeded(3, seed, other), deleted).findings).toEqual([other]);
  });

  it('tells apart findings without a link by language and price', () => {
    const seed = finding('a/box', { url: '' });
    const mine = data({ findings: [finding('a/box', { url: '', price: 30 })] });
    expect(addSeeds(seeded(2, seed), mine).findings).toHaveLength(2);
    expect(addSeeds(seeded(2, seed), data({ findings: [seed] })).findings).toHaveLength(1);
  });
});
