import { decode, encode } from '@core/storage/stored-data';
import {
  PUBLISHED_RATES,
  RATES,
  RATE_CURRENCIES,
  effectiveRates,
  parseRate,
  withRate,
} from './rates';

const DEFAULTS = { CNY: 7.5, JPY: 177.5, KRW: 1499, TWD: 36.8, HKD: 8.83 };

const effective = (inherited: Record<string, number>[], edits = {}) =>
  effectiveRates(null, inherited, edits, PUBLISHED_RATES);

describe('PUBLISHED_RATES', () => {
  it('AC12 keeps the three published sets exactly', () => {
    expect(PUBLISHED_RATES).toEqual([
      DEFAULTS,
      { CNY: 7.4925, JPY: 177.58, KRW: 1496.54, TWD: 36.8, HKD: 8.7859 },
      { CNY: 7.524, JPY: 177.58, KRW: 1499.01, TWD: 36.8, HKD: 8.8316 },
    ]);
  });
});

describe('effectiveRates', () => {
  it('AC7 gives the five currencies, from the defaults when there is nothing else', () => {
    expect(RATE_CURRENCIES).toEqual(['CNY', 'JPY', 'KRW', 'TWD', 'HKD']);
    expect(effective([])).toEqual(DEFAULTS);
  });

  it('AC6 puts the reference over the defaults', () => {
    expect(effectiveRates({ CNY: 7.524 }, [], {}, PUBLISHED_RATES)).toEqual({
      ...DEFAULTS,
      CNY: 7.524,
    });
  });

  it('AC12 takes each currency from the first inherited set that has it', () => {
    const rates = effective([{ CNY: 7.8 }, { CNY: 7.6, JPY: 170 }]);
    expect([rates.CNY, rates.JPY, rates.KRW]).toEqual([7.8, 170, 1499]);
  });

  it('AC12 puts an edit over the inherited rates', () => {
    expect(effective([{ CNY: 7.8 }], { CNY: 7.5 }).CNY).toBe(7.5);
  });

  it.each([7.5, 7.4925, 7.524])('AC12 does not count an inherited %d, which is a copy', (copy) => {
    expect(effective([{ CNY: copy }, { CNY: 7.6 }]).CNY).toBe(7.6);
    expect(effectiveRates({ CNY: 7.7 }, [{ CNY: copy }], {}, PUBLISHED_RATES).CNY).toBe(7.7);
  });

  it('AC12 counts a copy of another currency as an edit', () => {
    expect(effective([{ TWD: 7.5 }]).TWD).toBe(7.5);
  });

  it('AC12 does not count a copy of a rate of the catalog', () => {
    const rates = effectiveRates(null, [{ CNY: 7.9 }, { CNY: 7.6 }], {}, [{ CNY: 7.9 }]);
    expect(rates.CNY).toBe(7.6);
  });

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])('AC11 ignores %d', (wrong) => {
    const rates = effectiveRates(
      { CNY: wrong },
      [{ CNY: wrong }, { CNY: 7.6 }],
      { CNY: wrong },
      [],
    );
    expect(rates.CNY).toBe(7.6);
    expect(effectiveRates({ CNY: wrong }, [], {}, []).CNY).toBe(7.5);
  });

  it('AC7 ignores a currency it does not know', () => {
    expect(effective([{ USD: 2 }], { GBP: 3 })).toEqual(DEFAULTS);
  });
});

describe('parseRate', () => {
  it.each([
    ['7', 7],
    ['7,524', 7.524],
    ['7,4925', 7.4925],
    ['1.499,01', 1499.01],
    [' 8,8316 ', 8.8316],
  ])('AC11 reads %o', (text, rate) => {
    expect(parseRate(text)).toBe(rate);
  });

  it.each(['', '0', '0,0000', '-7', '7.5', '7,49251', 'x'])('AC11 rejects %o', (text) => {
    expect(parseRate(text)).toBeNull();
  });
});

describe('withRate', () => {
  it('AC12 returns a new set with the rate, and leaves the saved one alone', () => {
    const saved = { edits: { JPY: 170 } };
    expect(withRate(saved, 'CNY', 7.6)).toEqual({ edits: { JPY: 170, CNY: 7.6 } });
    expect(saved).toEqual({ edits: { JPY: 170 } });
  });
});

describe('RATES', () => {
  it('AC12 has its own key and starts with no edits', () => {
    expect([RATES.key, RATES.version, RATES.initial]).toEqual([
      'boostermath.v2.rates',
      1,
      { edits: {} },
    ]);
  });

  it('AC11 reads back what it writes, and takes no rate that is not a number', () => {
    const text = encode(RATES, { edits: { CNY: 7.6 } });
    expect(decode(RATES, text)).toEqual({ status: 'valid', value: { edits: { CNY: 7.6 } } });
    expect(decode(RATES, '{"v":1,"data":{"edits":{"CNY":"7,6"}}}')).toEqual({ status: 'damaged' });
  });
});
