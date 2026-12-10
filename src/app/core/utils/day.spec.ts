import { localDay } from './day';

describe('localDay', () => {
  afterEach(() => vi.unstubAllEnvs());

  it.each(['Pacific/Kiritimati', 'Pacific/Pago_Pago'])(
    'AC2 gives the local day at both ends of it in %s',
    (zone) => {
      vi.stubEnv('TZ', zone);
      expect(localDay(new Date(2026, 0, 5, 0, 1))).toBe('2026-01-05');
      expect(localDay(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31');
    },
  );
});
