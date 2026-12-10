import { localDay } from './day';

describe('localDay', () => {
  it('AC2 gives the local day at both ends of it', () => {
    expect(localDay(new Date(2026, 0, 5, 0, 1))).toBe('2026-01-05');
    expect(localDay(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31');
  });
});
