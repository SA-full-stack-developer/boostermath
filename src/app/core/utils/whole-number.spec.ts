import { parseWholeNumber } from './whole-number';

describe('parseWholeNumber', () => {
  it.each([
    ['0', 0],
    ['7', 7],
    [' 012 ', 12],
  ])('reads %j', (text, value) => {
    expect(parseWholeNumber(text)).toBe(value);
  });

  it.each(['', '  ', '-1', '+2', '1,5', '1.5', '1e3', '2a', '9'.repeat(400)])(
    'rejects %j',
    (text) => {
      expect(parseWholeNumber(text)).toBeNull();
    },
  );
});
