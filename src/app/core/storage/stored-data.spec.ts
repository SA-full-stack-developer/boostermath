import { StoredDefinition, decode, encode } from './stored-data';

interface Trip {
  city: string;
  days: number;
}

const TRIP: StoredDefinition<Trip> = {
  key: 'boostermath.v2.trip',
  version: 3,
  initial: { city: '', days: 0 },
  isValid: (data): data is Trip =>
    typeof data === 'object' &&
    data !== null &&
    'city' in data &&
    typeof data.city === 'string' &&
    'days' in data &&
    typeof data.days === 'number',
  upgrade: (data, version) => {
    if (version === 1) return { ...(data as object), days: 7 };
    throw new Error('unknown version');
  },
  readUnversioned: (text) => ({ city: text, days: 1 }),
};

describe('stored data', () => {
  it('writes the version next to the data', () => {
    expect(encode(TRIP, { city: 'Cádiz', days: 2 })).toBe(
      '{"v":3,"data":{"city":"Cádiz","days":2}}',
    );
  });

  it.each([
    ['the current version', '{"v":3,"data":{"city":"Cádiz","days":2}}', { city: 'Cádiz', days: 2 }],
    ['an older version', '{"v":1,"data":{"city":"Cádiz"}}', { city: 'Cádiz', days: 7 }],
    ['text without a version', 'Cádiz', { city: 'Cádiz', days: 1 }],
    ['JSON without a version', '5', { city: '5', days: 1 }],
    ['nothing', null, TRIP.initial],
  ])('reads %s', (_, text, value) => {
    expect(decode(TRIP, text)).toEqual({ status: 'valid', value });
  });

  it.each([
    ['a wrong shape', '{"v":3,"data":{"city":5}}'],
    ['no shape', '{"v":3,"data":null}'],
    ['a failed upgrade', '{"v":2,"data":{"city":"Cádiz","days":2}}'],
  ])('finds %s damaged', (_, text) => {
    expect(decode(TRIP, text)).toEqual({ status: 'damaged' });
  });

  it.each(['', '{"v":3,"da', '[]', 'null', '{"v":0,"data":1}', '{"v":1.5,"data":1}', '{"v":3}'])(
    'takes %o as unversioned, damaged unless the definition reads it',
    (text) => {
      const definition = {
        ...TRIP,
        readUnversioned: undefined,
        isValid: (data: unknown): data is Trip => data !== 1,
      };
      expect(decode(definition, text)).toEqual({ status: 'damaged' });
    },
  );

  it('finds newer data even when its shape is valid', () => {
    expect(decode(TRIP, '{"v":4,"data":{"city":"Cádiz","days":2}}')).toEqual({ status: 'newer' });
  });
});
