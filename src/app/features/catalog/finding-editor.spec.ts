import { TestBed } from '@angular/core/testing';
import { CatalogExpansion, readExpansion } from '@core/data/catalog/catalog';
import { Finding } from '@core/data/finding/finding';
import { FindingFields } from '@core/data/finding/finding-edit';
import { UserDataRepository } from '@core/data/user/user-data.repository';
import { savedData } from '@testing/storage';
import { FindingEditor } from './finding-editor';

const EXPANSION = readExpansion(
  {
    id: 'base',
    name: 'Base',
    rev: 1,
    csv: 'Box;9;50;;;ES;;;box',
    finds: [{ n: 'Box', s: 'Catalog shop', p: 40, u: 'https://shop.test/box' }],
  },
  'pokemon',
) as CatalogExpansion;
const KEY = 'boostermath.v2.expansion.base';
const GHOST: Finding = {
  productId: 'base/ghost',
  shop: 'Gone',
  price: 5,
  url: '',
  isAvailable: true,
  language: 'ES',
  notes: '',
  history: [],
  updatedAt: 1,
};
const fields = (change: Partial<FindingFields> = {}) => ({
  productId: 'base/box',
  shop: 'Mine',
  price: 30,
  url: '',
  isAvailable: true,
  language: 'ES',
  notes: '',
  ...change,
});

describe('FindingEditor', () => {
  const saved = () => savedData(KEY);
  const start = (stored: Finding[] = []) => {
    if (stored.length)
      localStorage.setItem(
        KEY,
        JSON.stringify({
          v: 1,
          data: { seedRevision: 0, seedKeys: [], findings: stored, products: {}, rates: {} },
        }),
      );
    return TestBed.inject(FindingEditor);
  };

  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('lists the catalog findings after the saved ones with their positions', () => {
    const editor = start([GHOST]);
    expect(editor.entries(EXPANSION).map(({ index, finding }) => [index, finding.shop])).toEqual([
      [0, 'Gone'],
      [1, 'Catalog shop'],
    ]);
  });

  it('AC9 edits a catalog finding after one of a product that no longer exists', () => {
    const editor = start([GHOST]);
    const target = editor.entries(EXPANSION)[1];
    expect(editor.edit(EXPANSION, target, fields({ price: 35 }))).toBe('saved');
    const data = saved();
    expect(data.findings.map(({ shop }: Finding) => shop)).toEqual(['Gone', 'Mine']);
    expect(data.findings[1].history).toEqual([{ price: 40, at: 0 }]);
    expect(data.seedKeys).toHaveLength(1);
    expect(editor.entries(EXPANSION)).toHaveLength(2);
  });

  it('AC9 AC8 a deleted catalog finding does not come back', () => {
    const editor = start();
    expect(editor.remove(EXPANSION, editor.entries(EXPANSION)[0])).toBe('saved');
    expect(saved().findings).toEqual([]);
    expect(editor.entries(EXPANSION)).toEqual([]);
  });

  it('adds and marks as unavailable', () => {
    const editor = start();
    expect(editor.add(EXPANSION, fields())).toBe('saved');
    const target = editor.entries(EXPANSION)[1];
    expect(editor.setAvailable(EXPANSION, target, false)).toBe('saved');
    expect(saved().findings[1]).toMatchObject({ shop: 'Mine', isAvailable: false });
  });

  it('AC13 blocks an action on a finding that is no longer there', () => {
    const editor = start();
    const target = editor.entries(EXPANSION)[0];
    expect(editor.remove(EXPANSION, target)).toBe('saved');
    const before = localStorage.getItem(KEY);
    expect(editor.remove(EXPANSION, target)).toBe('blocked');
    expect(editor.edit(EXPANSION, target, fields())).toBe('blocked');
    expect(localStorage.getItem(KEY)).toBe(before);
  });

  it('AC13 keeps everything when it cannot save', () => {
    const editor = start();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    expect(editor.add(EXPANSION, fields())).toBe('failed');
    const target = editor.entries(EXPANSION)[0];
    expect(editor.remove(EXPANSION, target)).toBe('failed');
    expect(editor.setAvailable(EXPANSION, target, false)).toBe('failed');
    expect(editor.edit(EXPANSION, target, fields({ price: 31 }))).toBe('failed');
    expect(TestBed.inject(UserDataRepository).expansion('base').value().findings).toEqual([]);
  });
});
