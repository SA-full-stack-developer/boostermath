import {
  PricedProduct,
  evaluateProduct,
  evaluateWrittenPrice,
  priceFacts,
  priceLimits,
  pvpInEuros,
  scaleOf,
  verdictOf,
} from './product-price';

const SETTINGS = { ideal: 6, max: 8, rates: { JPY: 180, BAD: 0 } };
const product = (change: Partial<PricedProduct> = {}) => ({
  packs: 9,
  pvp: { amount: 59.95, currency: 'EUR' },
  extras: [{ description: 'All', values: [{ euros: 13.5 }] }],
  language: 'ES',
  hasExtras: true,
  ...change,
});
const evaluate = (change: Partial<PricedProduct>, text: string) =>
  evaluateProduct(product(change), SETTINGS, text);

describe('pvpInEuros', () => {
  it.each([
    ['euros', { amount: 59.95, currency: 'EUR' }, 59.95],
    ['another currency', { amount: 7200, currency: 'JPY' }, 40],
    ['a currency without rate', { amount: 5, currency: 'USD' }, null],
    ['a currency with a wrong rate', { amount: 5, currency: 'BAD' }, null],
    ['an inherited name', { amount: 5, currency: 'constructor' }, null],
    ['a price of zero', { amount: 0, currency: 'EUR' }, null],
    ['no price', null, null],
  ])('AC8 converts %s', (_, pvp, euros) => {
    expect(pvpInEuros(product({ pvp }), SETTINGS)).toBe(euros);
  });
});

describe('evaluateProduct', () => {
  it('AC7 takes the recommended price while nothing is written', () => {
    expect(evaluate({}, ' ')).toEqual({
      kind: 'per-pack',
      source: 'pvp',
      pricePerPack: expect.closeTo(5.161),
      verdict: 'ok',
    });
  });

  it('AC7 takes the written price', () => {
    expect(evaluate({}, '80')).toEqual({
      kind: 'per-pack',
      source: 'shop',
      pricePerPack: expect.closeTo(7.389),
      verdict: 'wa',
    });
    expect(evaluate({ pvp: null }, '100')).toMatchObject({ source: 'shop', verdict: 'ko' });
  });

  it('AC5 stops subtracting the extras', () => {
    expect(evaluate({ hasExtras: false }, '')).toMatchObject({
      pricePerPack: expect.closeTo(6.661),
    });
  });

  it('AC7 compares a product without packs with its recommended price', () => {
    expect(evaluate({ packs: 0, pvp: { amount: 7200, currency: 'JPY' } }, '46')).toEqual({
      kind: 'reference',
      source: 'shop',
      percentOverPvp: expect.closeTo(15),
      verdict: 'wa',
    });
  });

  it.each([
    ['only the recommended price without packs', { packs: 0 }, '', 'only-pvp'],
    ['an invitation without price', { pvp: null }, '', 'ask'],
    ['an invitation without price nor packs', { packs: 0, pvp: null }, '', 'ask'],
    ['no comparison without packs nor price', { packs: 0, pvp: null }, '10', 'no-comparison'],
    ['no comparison with half a pack', { packs: 1.5 }, '10', 'no-comparison'],
    ['an error with a wrong price', {}, '17.99', 'invalid'],
    ['an error without packs', { packs: 0 }, 'x', 'invalid'],
  ])('AC7 gives %s', (_, change, text, kind) => {
    expect(evaluate(change, text)).toEqual({ kind });
  });
});

describe('priceLimits', () => {
  it('AC3 gives the prices where the verdict changes', () => {
    expect(priceLimits(product(), SETTINGS)).toEqual({ ok: 76.5, max: 85.5 });
  });

  it('ignores the extras that do not count', () => {
    expect(priceLimits(product({ hasExtras: false }), SETTINGS)).toEqual({ ok: 63, max: 72 });
  });

  it('AC6 never goes over the maximum', () => {
    expect(priceLimits(product({ extras: [] }), { ...SETTINGS, ideal: 10 })).toEqual({
      ok: 72,
      max: 72,
    });
  });

  it.each([
    ['packs', { packs: 0 }, SETTINGS],
    ['a valid limit', {}, { ...SETTINGS, max: 0 }],
  ])('gives nothing without %s', (_, change, settings) => {
    expect(priceLimits(product(change), settings)).toBeNull();
  });
});

describe('scaleOf', () => {
  it('places each verdict and the price', () => {
    expect(scaleOf(SETTINGS, 6)).toEqual({
      ok: expect.closeTo(58.333),
      wa: expect.closeTo(8.333),
      mark: 50,
    });
  });

  it('has no mark without a price', () => {
    expect(scaleOf(SETTINGS, null)).toMatchObject({ mark: null });
  });

  it('keeps the price inside', () => {
    expect(scaleOf(SETTINGS, 100)).toMatchObject({ mark: 100 });
  });
});

describe('evaluateWrittenPrice', () => {
  it('AC2 matches evaluateProduct for the same written price', () => {
    expect(evaluateWrittenPrice(product(), SETTINGS, 80)).toEqual(evaluate({}, '80'));
    expect(evaluateWrittenPrice(product(), SETTINGS, 40)).toEqual(evaluate({}, '40'));
  });

  it('AC2 reports no comparison without sensible data', () => {
    expect(evaluateWrittenPrice(product({ packs: 0 }), SETTINGS, 10)).toEqual(
      evaluate({ packs: 0 }, '10'),
    );
  });
});

describe('priceFacts', () => {
  const facts = (change: Partial<PricedProduct>, prices: number[]) =>
    priceFacts(product(change), prices, SETTINGS);

  it('AC6 takes the first finding price even if a later one is lower', () => {
    expect(facts({}, [80, 40])).toEqual({
      perPack: expect.closeTo(7.389),
      pvpPerPack: expect.closeTo(5.161),
      pvp: 59.95,
      verdict: 'wa',
      isIdeal: false,
    });
    expect(facts({}, [40, 80])).toMatchObject({
      perPack: expect.closeTo(2.944),
      isIdeal: true,
    });
  });

  it('AC7 takes the recommended price without findings', () => {
    expect(facts({}, [])).toEqual({
      perPack: expect.closeTo(5.161),
      pvpPerPack: expect.closeTo(5.161),
      pvp: 59.95,
      verdict: 'ok',
      isIdeal: true,
    });
  });

  it('AC7 judges a product without packs against its recommended price', () => {
    const change = { packs: 0, pvp: { amount: 7200, currency: 'JPY' } };
    expect(facts(change, [])).toEqual({
      perPack: null,
      pvpPerPack: null,
      pvp: 40,
      verdict: 'ok',
      isIdeal: true,
    });
    expect(facts(change, [80])).toMatchObject({ perPack: null, isIdeal: false });
  });

  it('AC7 is never ideal without recommended price nor findings', () => {
    expect(facts({ pvp: null }, [])).toEqual({
      perPack: null,
      pvpPerPack: null,
      pvp: null,
      verdict: null,
      isIdeal: false,
    });
  });

  it('AC6 prices a finding without a recommended price', () => {
    expect(facts({ pvp: null }, [40])).toEqual({
      perPack: expect.closeTo(2.944),
      pvpPerPack: null,
      pvp: null,
      verdict: 'ok',
      isIdeal: true,
    });
  });

  it('AC7 is not ideal when there is nothing to compare with', () => {
    expect(facts({ packs: 0, pvp: null }, [10])).toMatchObject({
      perPack: null,
      isIdeal: false,
    });
  });
});

describe('verdictOf', () => {
  it.each([
    ['a per-pack price in the ideal range', {}, '5', 'ok'],
    ['a per-pack price over the maximum', {}, '90', 'ko'],
    ['a reference against the PVP', { packs: 0 }, '59,95', 'ok'],
    ['a reference far over the PVP', { packs: 0 }, '120', 'ko'],
    ['nothing written', { pvp: null }, '', null],
    ['an invalid price', {}, 'abc', null],
    ['only the PVP', { packs: 0 }, '', null],
    ['no comparison', { packs: 0, pvp: null }, '10', null],
  ])('AC4 gives the verdict of %s', (_, change, text, expected) => {
    expect(verdictOf(evaluate(change, text))).toBe(expected);
  });

  it('AC4 gives a warning verdict for a price near the maximum', () => {
    expect(verdictOf(evaluate({ extras: [], hasExtras: false }, '70'))).toBe('wa');
  });
});
