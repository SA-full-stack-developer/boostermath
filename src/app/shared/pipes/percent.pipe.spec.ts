import { TestBed } from '@angular/core/testing';
import { PercentPipe } from './percent.pipe';

describe('PercentPipe', () => {
  const pipe = TestBed.configureTestingModule({ providers: [PercentPipe] }).inject(PercentPipe);

  it.each([
    [0, 'es', '0'],
    [12, 'es', '+12'],
    [-12, 'es', '-12'],
    [1234, 'es', '+1234'],
    [0.4, 'es', '0'],
    [0.5, 'es', '+1'],
    [-0.4, 'es', '0'],
    [-0.5, 'es', '-1'],
    [2.5, 'es', '+3'],
    [0, 'en', '0'],
    [12, 'en', '+12'],
    [-12, 'en', '-12'],
    [1234, 'en', '+1,234'],
  ] as const)('writes %s in %s as "%s"', (percent, language, expected) => {
    expect(pipe.transform(percent, language)).toBe(expected);
  });
});
