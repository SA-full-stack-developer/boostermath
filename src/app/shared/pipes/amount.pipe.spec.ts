import { TestBed } from '@angular/core/testing';
import { AmountPipe } from './amount.pipe';

describe('AmountPipe', () => {
  const pipe = TestBed.configureTestingModule({ providers: [AmountPipe] }).inject(AmountPipe);

  it.each([
    [0, '0,00'],
    [7, '7,00'],
    [12.5, '12,50'],
    [12.34, '12,34'],
    [1.006, '1,01'],
    [2.344, '2,34'],
    [1234.5, '1.234,50'],
    [1234567.891, '1.234.567,89'],
    [-1234.5, '-1.234,50'],
  ])('writes %s as "%s"', (amount, expected) => {
    expect(pipe.transform(amount)).toBe(expected);
  });
});
