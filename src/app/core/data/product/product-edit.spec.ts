import { Finding } from '@core/data/finding/finding';
import { ProductFields } from './product';
import {
  createProduct,
  deleteProduct,
  editProduct,
  restoreProduct,
  setAllExtras,
  setNotes,
  setPhoto,
} from './product-edit';
import { ExpansionData } from '@core/data/user/user-data';

const fields = (change: Partial<ProductFields> = {}): ProductFields => ({
  name: 'Box',
  packs: 9,
  pvp: { amount: 50, currency: 'EUR' },
  extras: [{ description: 'Promo', values: [{ euros: 2 }] }],
  origin: '',
  language: 'ES',
  date: '2026-01-01',
  image: 'https://img.test/box.webp',
  ...change,
});
const finding = (productId: string): Finding => ({
  productId,
  shop: 'Shop',
  price: 40,
  url: `https://shop.test/${productId}`,
  isAvailable: true,
  language: 'ES',
  notes: '',
  history: [],
});
const data = (change: Partial<ExpansionData> = {}) => ({
  seedRevision: 1,
  seedKeys: [],
  findings: [],
  products: {},
  rates: {},
  ...change,
});
const PHOTO = 'data:image/webp;base64,AAAA';
const roundTrip = (value: ExpansionData) => JSON.parse(JSON.stringify(value)) as ExpansionData;

describe('product-edit', () => {
  describe('createProduct', () => {
    it('AC1 stores an own product under an id that does not depend on the catalog', () => {
      const { data: next, id } = createProduct(data(), 'base', ['base/box'], fields());
      expect(id).toBe('base/own-box');
      expect(next.products[id]).toEqual({ own: fields() });
    });

    it('AC2 never reuses an id taken by the catalog or by saved products', () => {
      const saved = data({ products: { 'base/own-box': { own: fields() } } });
      const { id } = createProduct(saved, 'base', ['base/own-box-2'], fields());
      expect(id).toBe('base/own-box-3');
    });

    it('falls back to a generic id when the name has no letters or digits', () => {
      expect(createProduct(data(), 'base', [], fields({ name: '★' })).id).toBe('base/own-product');
    });
  });

  describe('setAllExtras', () => {
    it('sets the extras of every given product and keeps the rest of its data', () => {
      const saved = data({ products: { 'base/box': { notes: 'n', hasExtras: true } } });
      const next = setAllExtras(saved, ['base/box', 'base/own-tin'], false);
      expect(next.products).toEqual({
        'base/box': { notes: 'n', hasExtras: false },
        'base/own-tin': { hasExtras: false },
      });
    });
  });

  describe('editProduct', () => {
    it('replaces the fields of an own product', () => {
      const saved = data({ products: { 'base/own-box': { own: fields(), notes: 'n' } } });
      const next = editProduct(saved, 'base/own-box', undefined, fields({ packs: 12 }));
      expect(next.products['base/own-box']).toEqual({ own: fields({ packs: 12 }), notes: 'n' });
    });

    it('AC3 keeps only what differs from the catalog product', () => {
      const changed = fields({ name: 'Big box', pvp: { amount: 60, currency: 'JPY' } });
      const next = editProduct(data(), 'base/box', fields(), changed);
      expect(next.products['base/box']).toEqual({
        edits: { name: 'Big box', pvp: { amount: 60, currency: 'JPY' } },
      });
    });

    it('AC3b keeps an emptied PVP and emptied texts as edits after saving', () => {
      const next = editProduct(data(), 'base/box', fields(), fields({ pvp: null, date: '' }));
      expect(roundTrip(next).products['base/box']).toEqual({ edits: { pvp: null, date: '' } });
    });

    it('AC3b keeps a PVP left undefined as an emptied PVP', () => {
      const next = editProduct(data(), 'base/box', fields(), fields({ pvp: undefined }));
      expect(roundTrip(next).products['base/box']).toEqual({ edits: { pvp: null } });
    });

    it('drops the edits when every field matches the catalog again', () => {
      const saved = data({ products: { 'base/box': { edits: { packs: 3 }, notes: 'n' } } });
      expect(editProduct(saved, 'base/box', fields(), fields()).products['base/box']).toEqual({
        notes: 'n',
      });
    });

    it('AC4 keeps values by language in the extras', () => {
      const extras = [
        {
          description: 'Promo',
          values: [
            { language: 'ES', euros: 2 },
            { language: 'JP', euros: 4 },
          ],
        },
      ];
      const next = editProduct(data(), 'base/box', fields(), fields({ extras }));
      expect(next.products['base/box'].edits?.extras).toEqual(extras);
    });

    it('does nothing for an id that is neither own nor from the catalog', () => {
      const saved = data();
      expect(editProduct(saved, 'base/ghost', undefined, fields())).toBe(saved);
    });
  });

  describe('restoreProduct', () => {
    it('AC3 removes the edits and keeps photo, notes and marks', () => {
      const saved = data({
        products: {
          'base/box': { edits: { packs: 3 }, photo: PHOTO, notes: 'n', isFavorite: true },
        },
      });
      expect(restoreProduct(saved, 'base/box').products['base/box']).toEqual({
        photo: PHOTO,
        notes: 'n',
        isFavorite: true,
      });
    });

    it('forgets the entry when nothing else is left', () => {
      const saved = data({ products: { 'base/box': { edits: { packs: 3 } } } });
      expect(restoreProduct(saved, 'base/box').products).toEqual({});
    });

    it('does nothing when there are no edits', () => {
      const saved = data({ products: { 'base/box': { notes: 'n' } } });
      expect(restoreProduct(saved, 'base/box')).toBe(saved);
    });
  });

  describe('deleteProduct', () => {
    it('AC6 removes an own product and only its findings', () => {
      const saved = data({
        products: {
          'base/own-box': { own: fields(), photo: PHOTO, notes: 'n' },
          'base/box': { notes: 'keep' },
        },
        findings: [finding('base/own-box'), finding('base/box')],
      });
      const next = deleteProduct(saved, 'base/own-box');
      expect(next.products).toEqual({ 'base/box': { notes: 'keep' } });
      expect(next.findings).toEqual([finding('base/box')]);
    });

    it('AC6 never deletes a catalog product', () => {
      const saved = data({
        products: { 'base/box': { edits: { packs: 3 } } },
        findings: [finding('base/box')],
      });
      expect(deleteProduct(saved, 'base/box')).toBe(saved);
    });
  });

  describe('setPhoto', () => {
    it('AC7 stores an uploaded file as the photo and keeps the link', () => {
      const next = setPhoto(data(), 'base/box', fields(), PHOTO);
      expect(next.products['base/box']).toEqual({ photo: PHOTO });
    });

    it('AC7 stores a link as the image field and drops the photo', () => {
      const saved = data({ products: { 'base/box': { photo: PHOTO } } });
      const next = setPhoto(saved, 'base/box', fields(), 'https://img.test/new.png');
      expect(next.products['base/box']).toEqual({
        edits: { image: 'https://img.test/new.png' },
      });
    });

    it('AC7 removes the photo first when cleared', () => {
      const saved = data({ products: { 'base/box': { photo: PHOTO } } });
      expect(setPhoto(saved, 'base/box', fields(), '').products).toEqual({});
    });

    it('AC7 empties the link when cleared without a photo', () => {
      const next = setPhoto(data(), 'base/box', fields(), '');
      expect(roundTrip(next).products['base/box']).toEqual({ edits: { image: '' } });
    });

    it('AC7 keeps the other edits of a catalog product when the link changes', () => {
      const saved = data({ products: { 'base/box': { edits: { packs: 3 } } } });
      const next = setPhoto(saved, 'base/box', fields(), 'https://img.test/new.png');
      expect(next.products['base/box']).toEqual({
        edits: { packs: 3, image: 'https://img.test/new.png' },
      });
    });

    it('does nothing for an id that is neither own nor from the catalog', () => {
      const saved = data();
      expect(setPhoto(saved, 'base/ghost', undefined, PHOTO)).toBe(saved);
    });

    it('changes the image of an own product in its own fields', () => {
      const saved = data({ products: { 'base/own-box': { own: fields() } } });
      const next = setPhoto(saved, 'base/own-box', undefined, '');
      expect(next.products['base/own-box']).toEqual({ own: fields({ image: '' }) });
    });

    it('rejects anything that is not a web link or an uploaded image', () => {
      const saved = data();
      expect(setPhoto(saved, 'base/box', fields(), 'javascript:alert(1)')).toBe(saved);
      expect(setPhoto(saved, 'base/box', fields(), 'data:image/svg+xml;base64,AA')).toBe(saved);
    });
  });

  describe('setNotes', () => {
    it('AC8 saves the notes trimmed', () => {
      expect(setNotes(data(), 'base/box', fields(), '  Sealed  ').products['base/box']).toEqual({
        notes: 'Sealed',
      });
    });

    it('AC8 deletes notes left empty or blank', () => {
      const saved = data({ products: { 'base/box': { notes: 'old', photo: PHOTO } } });
      expect(setNotes(saved, 'base/box', fields(), '   ').products['base/box']).toEqual({
        photo: PHOTO,
      });
    });

    it('rejects notes over 1000 characters', () => {
      const saved = data();
      expect(setNotes(saved, 'base/box', fields(), 'x'.repeat(1001))).toBe(saved);
    });

    it('AC8 accepts exactly 1000 characters, counted after trimming', () => {
      const notes = 'x'.repeat(1000);
      expect(setNotes(data(), 'base/box', fields(), notes).products['base/box']).toEqual({ notes });
      expect(setNotes(data(), 'base/box', fields(), `  ${notes}  `).products['base/box']).toEqual({
        notes,
      });
    });

    it('does nothing for an id that is neither own nor from the catalog', () => {
      const saved = data();
      expect(setNotes(saved, 'base/ghost', undefined, 'hi')).toBe(saved);
    });
  });

  describe('closing review', () => {
    it('AC1 keeps the place of an own product when it is saved again', () => {
      const own = (name: string) => ({ own: fields({ name }) });
      const start = data({ products: { 'base/own-a': own('A'), 'base/own-b': own('B') } });
      const order = (value: ExpansionData) => Object.keys(value.products);
      expect(order(setNotes(start, 'base/own-a', undefined, 'Nota'))).toEqual([
        'base/own-a',
        'base/own-b',
      ]);
      expect(order(editProduct(start, 'base/own-a', undefined, fields({ name: 'C' })))).toEqual([
        'base/own-a',
        'base/own-b',
      ]);
    });

    it('AC3 shows every change to an own product that also carries edits', () => {
      const id = 'base/caja';
      const start = data({
        products: {
          [id]: {
            own: fields({ date: '', image: '' }),
            edits: { date: '2024-01-01', image: 'https://img.test/a.png' },
          },
        },
      });
      const edited = editProduct(
        start,
        id,
        undefined,
        fields({ date: '2025-05-05', image: 'https://img.test/a.png' }),
      );
      expect(edited.products[id]).toEqual({
        own: fields({ date: '2025-05-05', image: 'https://img.test/a.png' }),
      });
      const linked = setPhoto(start, id, undefined, 'https://img.test/b.png');
      expect(linked.products[id]).toEqual({
        own: fields({ date: '2024-01-01', image: 'https://img.test/b.png' }),
      });
      const removed = setPhoto(start, id, undefined, '');
      expect(removed.products[id]).toEqual({ own: fields({ date: '2024-01-01', image: '' }) });
    });
  });
});
