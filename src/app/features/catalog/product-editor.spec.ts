import { TestBed } from '@angular/core/testing';
import { CatalogExpansion, readExpansion } from '@core/data/catalog/catalog';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { ProductFields } from '@core/data/product/product';
import { of } from 'rxjs';
import { ProductEditor } from './product-editor';

const EXPANSION = readExpansion(
  {
    id: 'base',
    name: 'Base',
    rev: 1,
    csv: 'Box;9;50;;;ES;;;box',
    finds: [{ n: 'Box', s: 'Shop', p: 40, u: 'https://shop.test/box' }],
  },
  'pokemon',
) as CatalogExpansion;
const CATALOG = {
  games: [{ id: 'pokemon', name: 'Pokémon', icon: '', image: '' }],
  expansions: [EXPANSION],
  calendar: [],
  news: [],
  missing: [],
  hasGames: true,
  hasAllExpansions: true,
};
const KEY = 'boostermath.v2.expansion.base';
const fields = (change: Partial<ProductFields> = {}) => ({
  name: 'Caja',
  packs: 36,
  pvp: { amount: 150, currency: 'EUR' },
  extras: [{ description: 'Promo', values: [{ euros: 2 }] }],
  origin: '',
  language: 'ES',
  date: '',
  image: '',
  ...change,
});
const PHOTO = 'data:image/webp;base64,AAAA';

describe('ProductEditor', () => {
  const start = async () => {
    TestBed.configureTestingModule({
      providers: [{ provide: CatalogRepository, useValue: { load: () => of(CATALOG) } }],
    });
    const store = TestBed.inject(CatalogStore);
    await store.whenLoaded();
    const view = () => store.view(EXPANSION);
    return { editor: TestBed.inject(ProductEditor), view };
  };
  const saved = () => JSON.parse(localStorage.getItem(KEY) ?? 'null')?.data;
  const fill = () =>
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });

  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('AC1 AC2 saves an own product after the catalog ones', async () => {
    const { editor, view } = await start();
    const { result, id } = editor.createProduct(EXPANSION, fields());
    expect(result).toBe('saved');
    expect(id).toBe('base/own-caja');
    expect(view().products.map(({ name }) => name)).toEqual(['Box', 'Caja']);
    expect(editor.isOwn(EXPANSION, id)).toBe(true);
    expect(editor.isOwn(EXPANSION, 'base/box')).toBe(false);
  });

  it('AC3 edits a catalog product as a difference and restores it', async () => {
    const { editor, view } = await start();
    const box = view().products[0];
    const changed = { ...fields(), name: 'Big box', image: box.image };
    expect(editor.editProduct(EXPANSION, 'base/box', changed)).toBe('saved');
    expect(view().products[0].name).toBe('Big box');
    expect(view().findings).toHaveLength(1);
    expect(editor.isEdited(EXPANSION, 'base/box')).toBe(true);
    expect(editor.restoreProduct(EXPANSION, 'base/box')).toBe('saved');
    expect(view().products[0].name).toBe('Box');
    expect(editor.isEdited(EXPANSION, 'base/box')).toBe(false);
    expect(editor.restoreProduct(EXPANSION, 'base/box')).toBe('blocked');
  });

  it('AC6 deletes only own products', async () => {
    const { editor, view } = await start();
    const { id } = editor.createProduct(EXPANSION, fields());
    expect(editor.deleteProduct(EXPANSION, 'base/box')).toBe('blocked');
    expect(editor.deleteProduct(EXPANSION, id)).toBe('saved');
    expect(view().products.map(({ name }) => name)).toEqual(['Box']);
  });

  it('AC7 AC8 sets the photo and the notes of a catalog product', async () => {
    const { editor, view } = await start();
    expect(editor.setPhoto(EXPANSION, 'base/box', PHOTO)).toBe('saved');
    expect(editor.setNotes(EXPANSION, 'base/box', ' Sellado ')).toBe('saved');
    expect(view().products[0]).toMatchObject({ photo: PHOTO, notes: 'Sellado' });
    expect(saved().products['base/box']).toEqual({ photo: PHOTO, notes: 'Sellado' });
  });

  it('refuses a product that does not exist', async () => {
    const { editor } = await start();
    expect(editor.editProduct(EXPANSION, 'base/ghost', fields())).toBe('blocked');
    expect(editor.setNotes(EXPANSION, 'base/ghost', 'x')).toBe('blocked');
    expect(saved()).toBeUndefined();
  });

  it('AC9 changes nothing when it cannot save', async () => {
    const { editor, view } = await start();
    fill();
    expect(editor.createProduct(EXPANSION, fields()).result).toBe('failed');
    expect(editor.setNotes(EXPANSION, 'base/box', 'x')).toBe('failed');
    expect(view().products.map(({ name, notes }) => [name, notes])).toEqual([['Box', '']]);
  });

  it('marks AC1 saves the three marks of a product', async () => {
    const { editor, view } = await start();
    expect(editor.setMark(EXPANSION, 'base/box', 'favorite', true)).toBe('saved');
    expect(editor.setMark(EXPANSION, 'base/box', 'wished', true)).toBe('saved');
    expect(editor.setMark(EXPANSION, 'base/box', 'obtained', true)).toBe('saved');
    const marks = { isFavorite: true, isWished: true, isObtained: true };
    expect(view().products[0]).toMatchObject(marks);
    expect(saved().products['base/box']).toEqual(marks);
    expect(editor.setMark(EXPANSION, 'base/box', 'wished', true)).toBe('blocked');
  });

  it('marks AC5 unmarking the favorite drops its priority', async () => {
    const { editor, view } = await start();
    editor.setMark(EXPANSION, 'base/box', 'favorite', true);
    editor.setPriority(EXPANSION, 'base/box', 2);
    expect(editor.setMark(EXPANSION, 'base/box', 'favorite', false)).toBe('saved');
    expect(view().products[0]).toMatchObject({ isFavorite: false, priority: null });
    expect(editor.setMark(EXPANSION, 'base/box', 'favorite', true)).toBe('saved');
    expect(saved().products['base/box']).toEqual({ isFavorite: true });
  });

  it('marks AC5 sets and clears the priority only of a favorite', async () => {
    const { editor, view } = await start();
    expect(editor.setPriority(EXPANSION, 'base/box', 2)).toBe('blocked');
    expect(saved()).toBeUndefined();
    editor.setMark(EXPANSION, 'base/box', 'favorite', true);
    expect(editor.setPriority(EXPANSION, 'base/box', 2)).toBe('saved');
    expect(view().products[0].priority).toBe(2);
    expect(editor.setPriority(EXPANSION, 'base/box', null)).toBe('saved');
    expect(saved().products['base/box']).toEqual({ isFavorite: true });
  });

  it('marks AC16 keeps the saved marks and priority when it cannot save', async () => {
    const { editor, view } = await start();
    editor.setMark(EXPANSION, 'base/box', 'favorite', true);
    editor.setPriority(EXPANSION, 'base/box', 2);
    fill();
    expect(editor.setMark(EXPANSION, 'base/box', 'wished', true)).toBe('failed');
    expect(editor.setMark(EXPANSION, 'base/box', 'favorite', false)).toBe('failed');
    expect(editor.setPriority(EXPANSION, 'base/box', 1)).toBe('failed');
    expect(view().products[0]).toMatchObject({ isFavorite: true, isWished: false, priority: 2 });
  });
});
