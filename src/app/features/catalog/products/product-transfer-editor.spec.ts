import { TestBed } from '@angular/core/testing';
import { CatalogExpansion, readExpansion } from '@core/data/catalog/catalog';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { expansionDefinition } from '@core/data/user/user-data';
import { catalogOf, expansionOf } from '@testing/catalog-fixture';
import { savedData } from '@testing/storage';
import { of } from 'rxjs';
import { CatalogEditor } from '../shared/catalog-editor';
import { ProductEditor } from './product-editor';
import { ProductTransferEditor } from './product-transfer-editor';

const BASE = expansionOf('Box;9;50;;;ES;;;box', [
  { n: 'Box', s: 'Shop', p: 40, u: 'https://shop.test/box' },
]);
const JUNGLE = readExpansion(
  { id: 'jungle', name: 'Jungle', rev: 1, csv: 'Tin;5;30;;;ES;;;tin', finds: [] },
  'pokemon',
) as CatalogExpansion;
const CATALOG = catalogOf([BASE, JUNGLE]);
const LIBRARY_KEY = 'boostermath.v2.library';
const keyOf = (id: string) => expansionDefinition(id).key;
const FIELDS = {
  name: 'Caja',
  packs: 36,
  pvp: { amount: 150, currency: 'EUR' },
  extras: [],
  origin: '',
  language: 'ES',
  date: '',
  image: '',
};
const lorcana = { name: 'Lorcana', icon: 'A', image: '' };

describe('ProductTransferEditor', () => {
  const start = async () => {
    TestBed.configureTestingModule({
      providers: [{ provide: CatalogRepository, useValue: { load: () => of(CATALOG) } }],
    });
    const store = TestBed.inject(CatalogStore);
    await store.whenLoaded();
    const editor = TestBed.inject(ProductTransferEditor);
    const products = TestBed.inject(ProductEditor);
    const catalog = TestBed.inject(CatalogEditor);
    const expansion = (id: string) =>
      store
        .games()
        .flatMap(({ expansions }) => expansions)
        .find((candidate) => candidate.id === id) as CatalogExpansion;
    const namesIn = (id: string) => store.view(expansion(id)).products.map(({ name }) => name);
    const own = () => products.createProduct(BASE, FIELDS).id;
    const request = (id: string, expansionId = 'jungle') => ({
      mode: 'copy' as const,
      source: BASE,
      seen: editor.snapshot(BASE, id) as NonNullable<ReturnType<typeof editor.snapshot>>,
      gameId: 'pokemon',
      target: { expansionId },
    });
    return { editor, products, catalog, store, expansion, namesIn, own, request };
  };
  const everything = () => JSON.stringify({ ...localStorage });
  const fromAnotherTab = (key: string, change: (data: ReturnType<typeof savedData>) => void) => {
    const data = savedData(key);
    change(data);
    localStorage.setItem(key, JSON.stringify({ v: 1, data }));
    window.dispatchEvent(new StorageEvent('storage', { key }));
  };

  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('AC5 offers every visible expansion but the source one', async () => {
    const { editor, catalog } = await start();
    catalog.createGame(lorcana);
    expect(editor.destinations('base')).toEqual([
      {
        id: 'pokemon',
        name: 'Pokémon',
        collections: [],
        expansions: [{ id: 'jungle', name: 'Jungle' }],
      },
      { id: 'lorcana', name: 'Lorcana', collections: [], expansions: [] },
    ]);
    catalog.hideGame('pokemon');
    expect(editor.destinations('base').map(({ id }) => id)).toEqual(['lorcana']);
  });

  it('has no snapshot of a product that does not exist', async () => {
    const { editor } = await start();
    expect(editor.snapshot(BASE, 'base/gone')).toBeUndefined();
    expect(editor.snapshot(BASE, 'base/box')?.findings).toHaveLength(1);
  });

  it('keeps the findings of another product out of the snapshot', async () => {
    const { editor, own } = await start();
    expect(editor.snapshot(BASE, own())?.findings).toEqual([]);
  });

  it('AC2 copies a catalog product with its findings and leaves the source', async () => {
    const { editor, store, expansion, namesIn, request } = await start();
    expect(editor.transfer(request('base/box'))).toEqual({
      result: 'saved',
      gameId: 'pokemon',
      gameName: 'Pokémon',
      expansionId: 'jungle',
      name: 'Box',
      expansionName: 'Jungle',
    });
    expect(namesIn('jungle')).toEqual(['Tin', 'Box']);
    expect(store.view(expansion('jungle')).findings).toHaveLength(1);
    expect(localStorage.getItem(keyOf('base'))).toBeNull();
    expect(localStorage.getItem(LIBRARY_KEY)).toBeNull();
  });

  it('AC6 numbers against a renamed catalog product of the destination', async () => {
    const { editor, products, expansion, namesIn, own, request } = await start();
    products.editProduct(expansion('jungle'), 'jungle/tin', FIELDS);
    expect(editor.transfer(request(own()))).toMatchObject({ result: 'saved', name: 'Caja (2)' });
    expect(namesIn('jungle')).toEqual(['Caja', 'Caja (2)']);
  });

  it('AC5 moves an own product to an expansion of another game', async () => {
    const { editor, catalog, namesIn, own, request } = await start();
    catalog.createGame(lorcana);
    const { id } = catalog.createExpansion('lorcana', { name: 'Uno', logo: '' });
    const moved = editor.transfer({ ...request(own(), id), mode: 'move', gameId: 'lorcana' });
    expect(moved).toMatchObject({
      result: 'saved',
      gameId: 'lorcana',
      gameName: 'Lorcana',
      expansionId: id,
      expansionName: 'Uno',
    });
    expect(namesIn(id)).toEqual(['Caja']);
    expect(namesIn('base')).toEqual(['Box']);
  });

  it('AC8 saves into a destination that changed, numbering with its current data', async () => {
    const { editor, catalog, products, expansion, namesIn, own, request } = await start();
    catalog.createGame(lorcana);
    const { id } = catalog.createExpansion('pokemon', { name: 'Uno', logo: '' });
    const asked = request(own(), id);
    products.createProduct(expansion(id), FIELDS);
    catalog.editExpansion(id, {
      name: 'Dos',
      logo: '',
      releases: [],
      gameId: 'lorcana',
    });
    expect(editor.transfer(asked)).toEqual({
      result: 'saved',
      gameId: 'lorcana',
      gameName: 'Lorcana',
      expansionId: id,
      name: 'Caja (2)',
      expansionName: 'Dos',
    });
    expect(namesIn(id)).toEqual(['Caja', 'Caja (2)']);
  });

  it('AC8 refuses a product that another tab changed', async () => {
    const { editor, own, request } = await start();
    const id = own();
    const asked = request(id);
    fromAnotherTab(keyOf('base'), (data) => (data.products[id].notes = 'Sellado'));
    const before = everything();
    expect(editor.transfer(asked).result).toBe('blocked');
    expect(everything()).toBe(before);
  });

  it('AC8 refuses to move a product that another tab added a finding to', async () => {
    const { editor, own, request } = await start();
    const id = own();
    const asked = { ...request(id), mode: 'move' as const };
    fromAnotherTab(keyOf('base'), (data) =>
      data.findings.push({
        productId: id,
        shop: 'Shop',
        price: 140,
        url: '',
        isAvailable: true,
        language: 'ES',
        notes: '',
        history: [],
      }),
    );
    const before = everything();
    expect(editor.transfer(asked).result).toBe('blocked');
    expect(everything()).toBe(before);
  });

  it('AC8 refuses to copy a product that another tab added a finding to', async () => {
    const { editor, own, request } = await start();
    const id = own();
    const asked = request(id);
    fromAnotherTab(keyOf('base'), (data) =>
      data.findings.push({
        productId: id,
        shop: 'Shop',
        price: 140,
        url: '',
        isAvailable: true,
        language: 'ES',
        notes: '',
        history: [],
      }),
    );
    const before = everything();
    expect(editor.transfer(asked).result).toBe('blocked');
    expect(everything()).toBe(before);
  });

  it('AC8 refuses a product that is no longer there', async () => {
    const { editor, products, own, request } = await start();
    const id = own();
    const asked = request(id);
    products.deleteProduct(BASE, id);
    const before = everything();
    expect(editor.transfer(asked).result).toBe('blocked');
    expect(everything()).toBe(before);
  });

  it('AC8 refuses the source, a deleted or a hidden destination', async () => {
    const { editor, catalog, own, request } = await start();
    const { id } = catalog.createExpansion('pokemon', { name: 'Uno', logo: '' });
    const mine = own();
    expect(editor.transfer(request(mine, 'base')).result).toBe('blocked');
    catalog.deleteExpansion(id);
    expect(editor.transfer(request(mine, id)).result).toBe('blocked');
    catalog.createGame(lorcana);
    catalog.hideGame('pokemon');
    const before = everything();
    expect(editor.transfer(request(mine)).result).toBe('blocked');
    expect(editor.transfer({ ...request(mine), target: { newName: 'Nueva' } }).result).toBe(
      'blocked',
    );
    expect(everything()).toBe(before);
  });

  it('refuses to move a catalog product', async () => {
    const { editor, request } = await start();
    expect(editor.transfer({ ...request('base/box'), mode: 'move' }).result).toBe('blocked');
    expect(everything()).toBe('{}');
  });

  it('AC8 refuses to write over data it cannot read', async () => {
    localStorage.setItem(keyOf('jungle'), 'damaged');
    const { editor, own, request } = await start();
    const asked = { ...request(own()), mode: 'move' as const };
    const before = everything();
    expect(editor.transfer(asked).result).toBe('blocked');
    expect(everything()).toBe(before);
  });

  it('AC15 creates the expansion together with the product', async () => {
    const { editor, namesIn, own, request } = await start();
    const moved = editor.transfer({
      ...request(own()),
      mode: 'move',
      target: { newName: '  Nueva ' },
    });
    expect(moved).toEqual({
      result: 'saved',
      gameId: 'pokemon',
      gameName: 'Pokémon',
      expansionId: 'nueva',
      name: 'Caja',
      expansionName: 'Nueva',
    });
    expect(savedData(LIBRARY_KEY).expansions.map(({ id }: { id: string }) => id)).toEqual([
      'nueva',
    ]);
    expect(namesIn('nueva')).toEqual(['Caja']);
    expect(namesIn('base')).toEqual(['Box']);
  });

  it.each([
    { accepted: 1, target: { expansionId: 'jungle' } },
    { accepted: 1, target: { newName: 'Nueva' } },
    { accepted: 2, target: { newName: 'Nueva' } },
  ])(
    'AC8 keeps the moved product when the storage takes $accepted writes and no more, to $target',
    async ({ accepted, target }) => {
      const { editor, products, expansion, own, request } = await start();
      products.createProduct(expansion('jungle'), FIELDS);
      const id = own();
      const asked = { ...request(id), mode: 'move' as const, target };
      const setItem = Storage.prototype.setItem;
      let writes = 0;
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
        this: Storage,
        key,
        text,
      ) {
        if (++writes > accepted) throw new DOMException('full', 'QuotaExceededError');
        setItem.call(this, key, text);
      });
      expect(editor.transfer(asked).result).toBe('failed');
      expect(savedData(keyOf('base')).products).toHaveProperty([id]);
    },
  );

  it.each([
    { place: 'an existing expansion', target: { expansionId: 'jungle' } },
    { place: 'a new expansion', target: { newName: 'Nueva' } },
  ])(
    'AC8 fails without writing when the browser denies the storage, to $place',
    async ({ target }) => {
      const { editor, own, request } = await start();
      const asked = { ...request(own()), mode: 'move' as const, target };
      const before = everything();
      vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
        throw new DOMException('blocked', 'SecurityError');
      });
      expect(editor.transfer(asked).result).toBe('failed');
      vi.restoreAllMocks();
      expect(everything()).toBe(before);
    },
  );

  it('AC8 AC15 leaves no empty expansion when it cannot save', async () => {
    const { editor, store, own, request } = await start();
    const asked = { ...request(own()), mode: 'move' as const, target: { newName: 'Nueva' } };
    const before = everything();
    const setItem = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, text) {
      if (key === keyOf('nueva')) throw new DOMException('full', 'QuotaExceededError');
      setItem.call(this, key, text);
    });
    expect(editor.transfer(asked).result).toBe('failed');
    expect(everything()).toBe(before);
    expect(store.findExpansion('pokemon', 'nueva')).toBeUndefined();
  });
});
