import { grid, longDay, monthLabel, monthName, monthOf, shift, weekdays } from './month';

describe('month', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('AC2 reads the month of a day', () => {
    expect(monthOf('2026-11-06')).toEqual({ year: 2026, month: 11 });
  });

  it('AC3 moves across years', () => {
    expect(shift({ year: 2026, month: 12 }, 1)).toEqual({ year: 2027, month: 1 });
    expect(shift({ year: 2026, month: 1 }, -1)).toEqual({ year: 2025, month: 12 });
    expect(shift({ year: 2026, month: 5 }, 0)).toEqual({ year: 2026, month: 5 });
  });

  it('AC2 builds weeks that start on Monday', () => {
    const weeks = grid({ year: 2026, month: 11 });
    expect(weeks.every((week) => week.length === 7)).toBe(true);
    expect(weeks[0]).toEqual([null, null, null, null, null, null, '2026-11-01']);
    expect(weeks.at(-1)).toEqual(['2026-11-30', null, null, null, null, null, null]);
    expect(weeks.flat().filter(Boolean)).toHaveLength(30);
  });

  it.each([
    [{ year: 2027, month: 2 }, 28, 4],
    [{ year: 2028, month: 2 }, 29, 5],
    [{ year: 2026, month: 12 }, 31, 5],
  ])('AC2 holds every day of %j', (month, days, weeks) => {
    expect(grid(month).flat().filter(Boolean)).toHaveLength(days);
    expect(grid(month)).toHaveLength(weeks);
  });

  it('AC7 keeps the years below 100 as they are', () => {
    const days = grid({ year: 26, month: 11 }).flat().filter(Boolean);
    expect([days[0], days.at(-1)]).toEqual(['0026-11-01', '0026-11-30']);
    expect(grid({ year: 26, month: 11 })[0].indexOf('0026-11-01')).toBe(6);
    expect(monthLabel({ year: 26, month: 11 }, 'en')).toBe('November 26');
  });

  it('AC17 names the month in each language', () => {
    expect(monthLabel({ year: 2026, month: 11 }, 'es')).toBe('noviembre de 2026');
    expect(monthLabel({ year: 2026, month: 11 }, 'en')).toBe('November 2026');
  });

  it('AC17 names the month alone in each language', () => {
    expect(monthName({ year: 2026, month: 11 }, 'es')).toBe('noviembre');
    expect(monthName({ year: 2026, month: 11 }, 'en')).toBe('November');
  });

  it('AC17 names the days from Monday to Sunday in each language', () => {
    expect(weekdays('es').map(({ long }) => long)).toEqual([
      'lunes',
      'martes',
      'miércoles',
      'jueves',
      'viernes',
      'sábado',
      'domingo',
    ]);
    expect(weekdays('en')[0]).toEqual({ short: 'Mon', long: 'Monday' });
    expect(weekdays('en')[6]).toEqual({ short: 'Sun', long: 'Sunday' });
  });

  it('AC4 writes the long date without moving the day', () => {
    vi.stubEnv('TZ', 'Pacific/Pago_Pago');
    expect(longDay('2026-11-06', 'es')).toBe('viernes, 6 de noviembre de 2026');
    expect(longDay('2026-11-06', 'en')).toMatch(/^Friday,? 6 November 2026$/);
  });
});
