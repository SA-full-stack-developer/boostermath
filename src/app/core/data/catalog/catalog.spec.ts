import { latestUpdate, readExpansion } from './catalog';

const RAW = { id: 'base', name: 'Base', csv: '', finds: [] };

describe('readExpansion', () => {
  it('AC11 keeps the date of the last catalog change', () => {
    expect(readExpansion({ ...RAW, updated: '2026-12-08' }, 'pokemon')?.updated).toBe('2026-12-08');
  });

  it('leaves the date empty when the file has none', () => {
    expect(readExpansion(RAW, 'pokemon')?.updated).toBe('');
  });
});

describe('latestUpdate', () => {
  it('returns the newest date', () => {
    expect(latestUpdate(['2026-12-08', '2027-01-02', '', '2026-12-14'])).toBe('2027-01-02');
  });

  it('returns nothing without dates', () => {
    expect(latestUpdate([])).toBe('');
  });
});
