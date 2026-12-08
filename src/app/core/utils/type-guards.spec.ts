import { isArrayOf, isNumber, isObjectOf, isOptional, isRecordOf, isString } from './type-guards';

describe('type guards', () => {
  const isPoint = isObjectOf({ x: isNumber }, { label: isString });

  it.each([{ x: 1 }, { x: 1, label: 'a' }, { x: 1, label: undefined, other: true }])(
    'accepts %o',
    (data) => expect(isPoint(data)).toBe(true),
  );

  it.each([null, [], 'x', {}, { x: '1' }, { x: NaN }, { x: 1, label: 5 }, { x: 1, label: null }])(
    'rejects %o',
    (data) => expect(isPoint(data)).toBe(false),
  );

  it('checks every item of lists and records', () => {
    expect(isArrayOf(isNumber)([1, 2])).toBe(true);
    expect(isArrayOf(isNumber)([1, '2'])).toBe(false);
    expect(isArrayOf(isNumber)({})).toBe(false);
    expect(isRecordOf(isNumber)({ a: 1 })).toBe(true);
    expect(isRecordOf(isNumber)({ a: '1' })).toBe(false);
    expect(isRecordOf(isNumber)([])).toBe(false);
  });

  it.each([
    [undefined, true],
    [null, true],
    ['a', true],
    [5, false],
  ])('takes %o as an optional text: %o', (data, isAccepted) =>
    expect(isOptional(isString)(data)).toBe(isAccepted),
  );
});
