import { NAME_LIMIT } from '@core/data/catalog/catalog';
import { Finding } from '@core/data/finding/finding';
import { ExpansionData } from '@core/data/user/user-data';
import { freeName, transferProduct } from './product-transfer';

type Input = Parameters<typeof transferProduct>[0];

const SEEN: Input['product'] = {
  id: 'from/box',
  name: 'Box',
  packs: 9,
  pvp: { amount: 50, currency: 'JPY' },
  extras: [{ description: 'Promo', values: [{ euros: 2, language: 'ES' }] }],
  origin: 'Shop',
  language: 'ES',
  date: '2026-01-01',
  image: '',
  asset: 'assets/productos/from/box.webp',
  hasExtras: true,
  isFavorite: false,
  priority: null,
  isWished: false,
  isObtained: false,
  notes: '',
  photo: '',
};
const FINDING: Finding = {
  productId: 'from/box',
  shop: 'Shop',
  price: 40,
  url: 'https://shop.test/box',
  isAvailable: false,
  language: 'ES',
  notes: 'n',
  history: [{ price: 45, at: 1 }],
  updatedAt: 7,
};
const OTHER: Finding = { ...FINDING, productId: 'from/other' };

const data = (change: Partial<ExpansionData> = {}) => ({
  seedRevision: 1,
  seedKeys: [],
  findings: [],
  products: {},
  rates: {},
  ...change,
});

const transfer = (change: Partial<Input> = {}) =>
  transferProduct({
    mode: 'copy',
    product: SEEN,
    findings: [FINDING],
    source: { id: 'from', data: data({ findings: [FINDING] }) },
    target: { id: 'to', data: data(), catalogIds: [], names: [] },
    ...change,
  });

const OWN_SOURCE = data({
  findings: [OTHER, FINDING],
  products: {
    'from/box': { own: { ...SEEN }, isFavorite: true },
    'from/other': { isWished: true },
  },
});

describe('product-transfer', () => {
  describe('freeName', () => {
    it('AC6 keeps a name that is free', () => {
      expect(freeName('Box', ['Other'])).toBe('Box');
      expect(freeName(' Box ', [])).toBe(' Box ');
    });

    it('AC6 numbers a repeated name with the first free number', () => {
      expect(freeName('Box', ['Box'])).toBe('Box (2)');
      expect(freeName('Box', ['Box', 'Box (2)'])).toBe('Box (3)');
      expect(freeName('Box', ['Box', 'Box (3)'])).toBe('Box (2)');
    });

    it('AC6 ignores case and outer spaces when comparing', () => {
      expect(freeName('Box', ['  bOX ', 'BOX (2)  '])).toBe('Box (3)');
    });

    it('AC6 numbers a name that already ends in a number', () => {
      expect(freeName('Box (2)', ['Box (2)'])).toBe('Box (2) (2)');
    });

    it('AC6 cuts the end of a long name to stay within the limit', () => {
      const long = 'a'.repeat(NAME_LIMIT);
      const free = freeName(long, [long]);
      expect(free).toBe(`${'a'.repeat(NAME_LIMIT - 4)} (2)`);
      expect(free).toHaveLength(NAME_LIMIT);
      expect(freeName(long, [long, free])).toBe(`${'a'.repeat(NAME_LIMIT - 4)} (3)`);
    });

    it('AC6 leaves no spaces before the number after cutting', () => {
      const long = `${'a'.repeat(NAME_LIMIT - 5)} bbbb`;
      expect(freeName(long, [long])).toBe(`${'a'.repeat(NAME_LIMIT - 5)} (2)`);
    });

    it('AC6 does not split a surrogate pair when cutting', () => {
      const long = `${'a'.repeat(NAME_LIMIT - 5)}\u{1F600}bbb`;
      expect(freeName(long, [long])).toBe(`${'a'.repeat(NAME_LIMIT - 5)} (2)`);
    });
  });

  describe('transferProduct', () => {
    it('AC2 creates an own product with what is seen and no edits', () => {
      const { target, id, name } = transfer();
      expect(id).toBe('to/own-box');
      expect(name).toBe('Box');
      expect(target.products[id]).toEqual({
        own: {
          name: 'Box',
          packs: 9,
          pvp: SEEN.pvp,
          extras: SEEN.extras,
          origin: 'Shop',
          language: 'ES',
          date: '2026-01-01',
          image: SEEN.asset,
        },
      });
      expect(Object.keys(target.products[id].own ?? {})).toEqual([
        'name',
        'packs',
        'pvp',
        'extras',
        'origin',
        'language',
        'date',
        'image',
      ]);
    });

    it('AC1 keeps its own image over the catalog one', () => {
      const { target, id } = transfer({ product: { ...SEEN, image: 'https://img.test/a.webp' } });
      expect(target.products[id].own?.image).toBe('https://img.test/a.webp');
    });

    it('AC1 carries all the user data', () => {
      const marked = {
        ...SEEN,
        hasExtras: false,
        isFavorite: true,
        priority: 2,
        isWished: true,
        isObtained: true,
        notes: 'Kept',
        photo: 'data:image/webp;base64,AAAA',
      };
      const { target, id } = transfer({ product: marked });
      expect(target.products[id]).toEqual({
        own: expect.objectContaining({ name: 'Box' }),
        hasExtras: false,
        isFavorite: true,
        priority: 2,
        isWished: true,
        isObtained: true,
        notes: 'Kept',
        photo: 'data:image/webp;base64,AAAA',
      });
    });

    it('AC6 adds it at the end with a free id and name', () => {
      const own = { own: { ...SEEN } };
      const { target, id, name } = transfer({
        target: {
          id: 'to',
          data: data({ products: { 'to/own-box-2': own, 'to/own-z': own } }),
          catalogIds: ['to/own-box-2-2'],
          names: ['box'],
        },
      });
      expect(name).toBe('Box (2)');
      expect(id).toBe('to/own-box-2-3');
      expect(Object.keys(target.products)).toEqual(['to/own-box-2', 'to/own-z', id]);
    });

    it('AC1 adds its findings with their history under the new id', () => {
      const theirs = { ...FINDING, productId: 'to/x' };
      const { target, id } = transfer({
        target: { id: 'to', data: data({ findings: [theirs] }), catalogIds: [], names: [] },
      });
      expect(target.findings).toEqual([theirs, { ...FINDING, productId: id }]);
    });

    it('AC2 leaves the source untouched when copying', () => {
      const before = structuredClone(OWN_SOURCE);
      const { source } = transfer({ source: { id: 'from', data: OWN_SOURCE } });
      expect(source).toBe(OWN_SOURCE);
      expect(source).toEqual(before);
    });

    it('AC3 removes the product and its findings from the source when moving', () => {
      const { source, target, id } = transfer({
        mode: 'move',
        source: { id: 'from', data: OWN_SOURCE },
      });
      expect(source.products).toEqual({ 'from/other': { isWished: true } });
      expect(source.findings).toEqual([OTHER]);
      expect(target.findings).toEqual([{ ...FINDING, productId: id }]);
    });
  });
});
