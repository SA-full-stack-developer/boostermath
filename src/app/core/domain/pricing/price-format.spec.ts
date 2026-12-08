import { formatAmount, parsePrice } from './price-format';

describe('parsePrice', () => {
  it.each([
    ['17,99', 17.99],
    ['17,9', 17.9],
    ['1234', 1234],
    ['1.234', 1234],
    ['1.234,56', 1234.56],
    ['1.234.567', 1234567],
    ['0,01', 0.01],
    [' 17,99 ', 17.99],
  ])('reads %o', (text, euros) => {
    expect(parsePrice(text)).toBe(euros);
  });

  it.each([
    '',
    ' ',
    '0',
    '0,00',
    '-5',
    '17.99',
    '1,234.56',
    '1.23,4',
    '12.34.567',
    '1234.567',
    '0.123',
    '17,999',
    '17,',
    ',99',
    '1 234',
    '17,99abc',
    '17,99 €',
    '1e3',
    'Infinity',
    '9'.repeat(400),
  ])('rejects %o', (text) => {
    expect(parsePrice(text)).toBeNull();
  });
});

describe('formatAmount', () => {
  it.each([
    [0, '0,00'],
    [17.9, '17,90'],
    [60 / 9, '6,67'],
    [1234.5, '1.234,50'],
    [1234567, '1.234.567,00'],
  ])('shows %d', (euros, text) => {
    expect(formatAmount(euros)).toBe(text);
  });

  it.each(['es', 'en'])('keeps the format when the page is in %s', (language) => {
    const previous = document.documentElement.lang;
    document.documentElement.lang = language;
    try {
      expect(formatAmount(1234.5)).toBe('1.234,50');
    } finally {
      document.documentElement.lang = previous;
    }
  });
});
