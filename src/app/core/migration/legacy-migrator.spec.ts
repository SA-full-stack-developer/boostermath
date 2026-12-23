import { TestBed } from '@angular/core/testing';
import { readExpansion } from '@core/data/catalog/catalog';
import { LegacyMigrator } from './legacy-migrator';

const EXPANSION = readExpansion(
  { id: 'a', name: 'A', rev: 1, csv: 'Box;9;50;;;ES;;;box', finds: [] },
  'g',
);
const CATALOG = {
  games: [{ id: 'g', name: 'G', icon: '', image: '' }],
  expansions: EXPANSION ? [EXPANSION] : [],
  calendar: [],
  news: [],
  missing: [] as string[],
};
const V1 = {
  'boostermath.v1.s.a': JSON.stringify({
    csv: 'Box;9;50;;;ES;;',
    finds: [{ n: 'Box', s: 'Shop', p: 5, u: 'https://s.test' }],
  }),
};
const DONE = 'boostermath.v2.migration';

describe('LegacyMigrator', () => {
  const migrate = (catalog = CATALOG) => TestBed.inject(LegacyMigrator).migrate(catalog);

  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('IB-8 migrates and keeps the old data', () => {
    for (const [key, text] of Object.entries(V1)) localStorage.setItem(key, text);
    expect(migrate()).toBe('done');
    expect(localStorage.getItem(DONE)).not.toBeNull();
    expect(localStorage.getItem('boostermath.v1.s.a')).toBe(V1['boostermath.v1.s.a']);
  });

  it('IB-8 waits for the whole catalog and writes nothing', () => {
    localStorage.setItem('boostermath.v1.s.a', V1['boostermath.v1.s.a']);
    expect(migrate({ ...CATALOG, missing: ['b.json'] })).toBe('postponed');
    expect(localStorage.getItem(DONE)).toBeNull();
  });

  it('IB-10 throws when the saved data cannot be read', () => {
    localStorage.setItem('boostermath.v1.s.a', V1['boostermath.v1.s.a']);
    localStorage.setItem('boostermath.v2.expansion.a', 'damaged');
    expect(() => migrate()).toThrow('The saved data cannot be read');
  });
});
