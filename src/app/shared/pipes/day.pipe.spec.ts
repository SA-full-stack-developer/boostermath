import { DayPipe } from './day.pipe';

describe('DayPipe', () => {
  it.each([
    ['2026-09-16', 'es', '16 sept 2026'],
    ['2026-09-16', 'en', '16 Sept 2026'],
    ['2026-13-45', 'es', ''],
    ['2026-02-30', 'es', ''],
    ['soon', 'es', ''],
    ['', 'en', ''],
  ] as const)('writes "%s" in %s', (text, language, expected) => {
    expect(new DayPipe().transform(text, language)).toBe(expected);
  });
});
