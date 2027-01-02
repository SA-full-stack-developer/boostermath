import { PriceInput, computeExtras, evaluatePrice, pricePerPack, verdict } from './price-rule';

const extra = (euros: number) => ({ description: 'Promo', values: [{ euros }] });
const byLanguage = (...values: [string, number][]) => ({
  description: 'Promo',
  values: values.map(([language, euros]) => ({ language, euros })),
});
const evaluate = (input: Partial<PriceInput>) =>
  evaluatePrice({
    price: 60,
    packs: 10,
    pvp: null,
    extras: [],
    language: 'ES',
    hasExtras: true,
    ideal: 6,
    max: 7.5,
    ...input,
  });

describe('evaluatePrice with packs', () => {
  it.each([
    [60, 9, 6, 6, 'ok'],
    [67.5, 10, 0, 6.75, 'ok'],
    [67.51, 10, 0, 6.751, 'wa'],
    [75, 10, 0, 7.5, 'wa'],
    [75.01, 10, 0, 7.501, 'ko'],
    [750.01, 100, 0, 7.5001, 'ko'],
    [20, 5, 25, 0, 'ok'],
  ])('%d € for %d packs with %d € in extras', (price, packs, extras, perPack, expected) => {
    expect(evaluate({ price, packs, extras: [extra(extras)] })).toEqual({
      kind: 'per-pack',
      pricePerPack: expect.closeTo(perPack, 9),
      verdict: expected,
    });
  });

  it('does not subtract the extras that are turned off', () => {
    expect(evaluate({ packs: 9, extras: [extra(6)], hasExtras: false })).toEqual({
      kind: 'per-pack',
      pricePerPack: 60 / 9,
      verdict: 'ok',
    });
  });

  it('uses the extras of the product language', () => {
    const extras = [byLanguage(['ES', 30], ['EN', 10])];
    expect(evaluate({ extras, language: 'EN' })).toMatchObject({ pricePerPack: 5 });
  });

  it('keeps the price per pack without a verdict when a threshold is not valid', () => {
    expect(evaluate({ ideal: 0 })).toEqual({ kind: 'per-pack', pricePerPack: 6, verdict: null });
  });
});

describe('evaluatePrice without packs', () => {
  it.each([
    [9, 10, -10, 'ok'],
    [11, 10, 10, 'ok'],
    [11.01, 10, 10.1, 'wa'],
    [13, 10, 30, 'wa'],
    [1100.01, 1000, 10.001, 'wa'],
    [13.01, 10, 30.1, 'ko'],
    [1300.01, 1000, 30.001, 'ko'],
  ])('%d € against a PVP of %d €', (price, pvp, percent, expected) => {
    expect(evaluate({ price, pvp, packs: 0, extras: [extra(5)] })).toEqual({
      kind: 'reference',
      percentOverPvp: expect.closeTo(percent, 9),
      verdict: expected,
    });
  });

  it('keeps every exact limit at any PVP', () => {
    for (let cents = 10; cents <= 100_000; cents += 10) {
      const pvp = cents / 100;
      const at = (percent: number) =>
        evaluate({ price: (cents * (100 + percent)) / 10_000, pvp, packs: 0 });
      expect(at(10)).toMatchObject({ verdict: 'ok' });
      expect(at(30)).toMatchObject({ verdict: 'wa' });
    }
  });

  it.each([null, 0, -1, Number.NaN])('has no verdict with a PVP of %o', (pvp) => {
    expect(evaluate({ pvp, packs: 0 })).toEqual({ kind: 'no-pvp' });
  });
});

describe('evaluatePrice with data that is not valid', () => {
  it.each([-1, 1.5, Number.NaN, Infinity])('does not calculate with %d packs', (packs) => {
    expect(evaluate({ packs, pvp: 10 })).toBeNull();
  });

  it.each([0, -5, Number.NaN, Infinity])('does not calculate with a price of %d', (price) => {
    expect(evaluate({ price })).toBeNull();
    expect(evaluate({ price, packs: 0, pvp: 10 })).toBeNull();
  });
});

describe('pricePerPack', () => {
  it('subtracts the extras and divides by the packs', () => {
    expect(pricePerPack(60, 6, 9)).toBe(6);
  });

  it.each([0, -1, 1.5])('has no price per pack with %d packs', (packs) => {
    expect(pricePerPack(60, 0, packs)).toBeNull();
  });

  it.each([0, -5, Number.NaN])('has no price per pack with a price of %d', (price) => {
    expect(pricePerPack(price, 0, 10)).toBeNull();
  });
});

describe('verdict', () => {
  it.each([
    [6, 'ok'],
    [6.01, 'ko'],
    [7, 'ko'],
  ])('lets the maximum decide when the ideal is higher: %d €', (perPack, expected) => {
    expect(verdict(perPack, 10, 6)).toBe(expected);
  });

  it('ignores the decimal noise at the limits', () => {
    expect(verdict(0.1 + 0.2, 0.2, 0.3)).toBe('wa');
    expect(verdict(0.1 + 0.2, 0.3, 0.3)).toBe('ok');
  });

  it.each([
    [0, 7.5],
    [-1, 7.5],
    [6, 0],
    [6, -1],
    [Number.NaN, 7.5],
    [6, Infinity],
  ])('has no verdict with an ideal of %d and a maximum of %d', (ideal, max) => {
    expect(verdict(5, ideal, max)).toBeNull();
  });
});

describe('computeExtras', () => {
  const spanish = byLanguage(['ES', 3], ['EN', 2]);
  const foreign = byLanguage(['EN', 2], ['KO', 1]);

  it.each([
    ['EN', spanish, 2],
    ['ES', spanish, 3],
    ['JP', spanish, 3],
    ['JP', byLanguage(['EN', 2], ['ES', 3]), 3],
    ['JP', foreign, 2],
    ['KO', foreign, 1],
    ['JP', extra(4), 4],
    ['EN', byLanguage(['ES', 3], ['EN', 0]), 0],
    ['JP', byLanguage(['JP', Number.NaN], ['ES', 3]), 3],
  ])('in %s', (language, item, euros) => {
    expect(computeExtras([item], language, true)).toBe(euros);
  });

  it('adds only the extras with a valid value', () => {
    const extras = [extra(4), extra(Number.NaN), extra(-2), byLanguage(), extra(1.5)];
    expect(computeExtras(extras, 'ES', true)).toBe(5.5);
  });

  it('adds nothing when the extras are turned off', () => {
    expect(computeExtras([extra(4)], 'ES', false)).toBe(0);
  });
});
