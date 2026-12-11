import { TestBed } from '@angular/core/testing';
import { PercentPipe } from './percent.pipe';

describe('PercentPipe', () => {
  const pipe = TestBed.configureTestingModule({ providers: [PercentPipe] }).inject(PercentPipe);

  it.each([
    [0, '0'],
    [12, '+12'],
    [-12, '-12'],
    [1234, '+1234'],
    [0.4, '0'],
    [0.5, '+1'],
    [-0.4, '0'],
    [-0.5, '-1'],
    [2.5, '+3'],
  ])('writes %s as "%s"', (percent, expected) => {
    expect(pipe.transform(percent)).toBe(expected);
  });
});
