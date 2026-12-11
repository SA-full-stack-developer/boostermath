import { Finding } from './finding';
import {
  FindingFields,
  HISTORY_LIMIT,
  addFinding,
  deleteFinding,
  editFinding,
  priceTrend,
  setAvailable,
  sortFindings,
} from './finding-edit';
import { ExpansionData } from '@core/data/user/user-data';

const finding = (change: Partial<Finding> = {}): Finding => ({
  productId: 'p1',
  shop: 'Shop',
  price: 20,
  url: 'https://shop.test/a',
  isAvailable: true,
  language: 'ES',
  notes: '',
  history: [],
  updatedAt: 100,
  ...change,
});
const fields = (change: Partial<FindingFields> = {}) => ({
  productId: 'p1',
  shop: 'Shop',
  price: 20,
  url: 'https://shop.test/a',
  isAvailable: true,
  language: 'ES',
  notes: '',
  ...change,
});
const data = (...findings: Finding[]): ExpansionData => ({
  seedRevision: 0,
  seedKeys: [],
  findings,
  products: {},
  rates: {},
});

describe('sortFindings', () => {
  it('AC1 puts available first and then the cheapest', () => {
    const entries = [
      { index: 0, finding: finding({ shop: 'a', price: 5, isAvailable: false }) },
      { index: 1, finding: finding({ shop: 'b', price: 30 }) },
      { index: 2, finding: finding({ shop: 'c', price: 10 }) },
      { index: 3, finding: finding({ shop: 'd', price: 3, isAvailable: false }) },
    ];
    expect(sortFindings(entries).map((entry) => entry.index)).toEqual([2, 1, 3, 0]);
  });

  it('keeps the order of equal prices and does not mutate', () => {
    const entries = [
      { index: 0, finding: finding({ shop: 'a' }) },
      { index: 1, finding: finding({ shop: 'b' }) },
    ];
    expect(sortFindings(entries).map((entry) => entry.index)).toEqual([0, 1]);
    expect(sortFindings([entries[1], entries[0]]).map((entry) => entry.index)).toEqual([1, 0]);
  });
});

describe('addFinding', () => {
  it('appends with empty history and the date', () => {
    const next = addFinding(data(finding()), fields({ shop: 'New' }), 500);
    expect(next.findings[1]).toEqual({ ...fields({ shop: 'New' }), history: [], updatedAt: 500 });
    expect(next.findings).toHaveLength(2);
  });
});

describe('editFinding', () => {
  it('AC5 stores the previous price with its date when the price changes', () => {
    const current = finding({ price: 19.99, updatedAt: 100 });
    const next = editFinding(
      data(current),
      { index: 0, finding: current },
      fields({ price: 17.99 }),
      900,
    );
    expect(next.findings[0]).toEqual({
      ...fields({ price: 17.99 }),
      history: [{ price: 19.99, at: 100 }],
      updatedAt: 900,
    });
  });

  it('AC5b stores at 0 when there was no date', () => {
    const current = finding({ updatedAt: undefined });
    const next = editFinding(
      data(current),
      { index: 0, finding: current },
      fields({ price: 10 }),
      900,
    );
    expect(next.findings[0].history).toEqual([{ price: 20, at: 0 }]);
  });

  it('AC6 keeps only the last ten prices', () => {
    expect(HISTORY_LIMIT).toBe(10);
    const history = Array.from({ length: 10 }, (_, at) => ({ price: at + 1, at }));
    const current = finding({ history });
    const next = editFinding(
      data(current),
      { index: 0, finding: current },
      fields({ price: 1 }),
      900,
    );
    expect(next.findings[0].history).toEqual([...history.slice(1), { price: 20, at: 100 }]);
  });

  it('AC6 keeps the history when the price is the same', () => {
    const current = finding({ history: [{ price: 30, at: 5 }] });
    const next = editFinding(
      data(current),
      { index: 0, finding: current },
      fields({ notes: 'x' }),
      900,
    );
    expect(next.findings[0]).toEqual({
      ...fields({ notes: 'x' }),
      history: [{ price: 30, at: 5 }],
      updatedAt: 900,
    });
  });

  it('keeps the product id and other findings', () => {
    const other = finding({ shop: 'Other' });
    const current = finding();
    const next = editFinding(
      data(other, current),
      { index: 1, finding: current },
      fields({ productId: 'p2', shop: 'Z' }),
      900,
    );
    expect(next.findings[0]).toBe(other);
    expect(next.findings[1].productId).toBe('p1');
  });

  it('returns the same data when the target does not match', () => {
    const source = data(finding());
    const stale = finding({ price: 99 });
    expect(editFinding(source, { index: 0, finding: stale }, fields(), 1)).toBe(source);
    expect(editFinding(source, { index: 4, finding: stale }, fields(), 1)).toBe(source);
  });
});

describe('setAvailable', () => {
  it('AC7 changes only availability', () => {
    const current = finding({ history: [{ price: 30, at: 5 }] });
    const next = setAvailable(data(current), { index: 0, finding: current }, false);
    expect(next.findings[0]).toEqual({ ...current, isAvailable: false });
  });

  it('returns the same data when the target does not match', () => {
    const source = data(finding());
    expect(setAvailable(source, { index: 0, finding: finding({ shop: 'x' }) }, false)).toBe(source);
  });
});

describe('deleteFinding', () => {
  it('removes only the target', () => {
    const other = finding({ shop: 'Other' });
    const current = finding();
    const next = deleteFinding(data(other, current), { index: 1, finding: current });
    expect(next.findings).toEqual([other]);
  });

  it('returns the same data when the target does not match', () => {
    const source = data(finding());
    expect(deleteFinding(source, { index: 3, finding: finding() })).toBe(source);
  });
});

describe('priceTrend', () => {
  it.each([
    ['no history', [], 20, null],
    ['a lower price', [{ price: 30, at: 1 }], 20, { previous: 30, isDown: true }],
    ['a higher price', [{ price: 10, at: 1 }], 20, { previous: 10, isDown: false }],
    [
      'the last entry',
      [
        { price: 5, at: 1 },
        { price: 25, at: 2 },
      ],
      20,
      { previous: 25, isDown: true },
    ],
  ])('uses %s', (_, history, price, expected) => {
    expect(priceTrend(finding({ history, price }))).toEqual(expected);
  });
});
