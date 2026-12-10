import { LOCALES, Language } from '@core/i18n/language';

export type Month = ReturnType<typeof monthOf>;

const WEEK = Array.from({ length: 7 }, (_, index) => index);

const format = (date: number | Date, language: Language, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(LOCALES[language], { ...options, timeZone: 'UTC' }).format(date);

const utcDate = (year: number, month: number, day: number) => {
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  return date;
};

export const monthOf = (day: string) => {
  const [year, month] = day.split('-').map(Number);
  return { year, month };
};

export const shift = ({ year, month }: Month, delta: number) => {
  const total = year * 12 + month - 1 + delta;
  return { year: Math.floor(total / 12), month: (((total % 12) + 12) % 12) + 1 };
};

export const grid = ({ year, month }: Month) => {
  const gap = (utcDate(year, month, 1).getUTCDay() + 6) % 7;
  const length = utcDate(year, month + 1, 0).getUTCDate();
  const cells = Array.from({ length: Math.ceil((gap + length) / 7) * 7 }, (_, index) =>
    index < gap || index >= gap + length
      ? null
      : utcDate(year, month, index - gap + 1)
          .toISOString()
          .slice(0, 10),
  );
  return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7));
};

export const monthLabel = ({ year, month }: Month, language: Language) =>
  format(utcDate(year, month, 1), language, { month: 'long', year: 'numeric' });

export const monthName = ({ year, month }: Month, language: Language) =>
  format(utcDate(year, month, 1), language, { month: 'long' });

export const weekdays = (language: Language) =>
  WEEK.map((index) => {
    const monday = Date.UTC(2024, 0, 1 + index);
    return {
      short: format(monday, language, { weekday: 'short' }),
      long: format(monday, language, { weekday: 'long' }),
    };
  });

export const longDay = (day: string, language: Language) =>
  format(new Date(day), language, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
