import { isDay } from '@core/utils/day';
import { Month, monthOf } from '@core/utils/month';
import { NAME_LIMIT, readCalendar } from '@core/data/catalog/catalog';
import { DEFAULT_ENTRY_COLOR } from './entry-color';
import { removeOwn, splitHidden } from './own-list';
import { CALENDAR } from '@core/data/user/user-data';

export { hideKey as hideEntry, restoreHidden as restoreAll } from './own-list';

export type Calendar = typeof CALENDAR.initial;
export type OwnEntry = Calendar['mine'][number];
export type CatalogEntry = NonNullable<ReturnType<typeof readCalendar>>[number];
export type CalendarItem = ReturnType<typeof visibleEntries>[number];

const COLOR = /^#[0-9a-f]{6}$/i;

export const safeColor = (text: string) => (COLOR.test(text) ? text : DEFAULT_ENTRY_COLOR);

export const catalogKey = ({ date, title }: CatalogEntry) => `s|${date}|${title}`;

const toItem = ({ date, title, color }: CatalogEntry, key: string, isOwn: boolean) => ({
  key,
  date,
  title,
  color: safeColor(color),
  isOwn,
});

export const visibleEntries = (catalog: readonly CatalogEntry[], saved: Calendar) =>
  [
    ...splitHidden(catalog, saved.hidden, catalogKey).visible.map((entry) =>
      toItem(entry, catalogKey(entry), false),
    ),
    ...saved.mine.map((entry) => toItem(entry, entry.id, true)),
  ].sort((first, second) => first.date.localeCompare(second.date));

export const hiddenCount = (catalog: readonly CatalogEntry[], saved: Calendar) =>
  splitHidden(catalog, saved.hidden, catalogKey).hiddenCount;

const freeId = (mine: readonly OwnEntry[], base: string) => {
  let id = base;
  for (let next = 2; mine.some((entry) => entry.id === id); next++) id = `${base}-${next}`;
  return id;
};

export const addEntry = (saved: Calendar, fields: CatalogEntry, now: number) => {
  const title = fields.title.trim();
  if (!isDay(fields.date) || !title || title.length > NAME_LIMIT) return saved;
  const entry = {
    id: freeId(saved.mine, `m${now}`),
    date: fields.date,
    title,
    color: safeColor(fields.color),
  };
  return { ...saved, mine: [...saved.mine, entry] };
};

export const removeEntry = (saved: Calendar, id: string) =>
  removeOwn(saved, (entry: OwnEntry) => entry.id === id);

export const inMonth = (items: readonly CalendarItem[], { year, month }: Month) =>
  items.filter(({ date }) => {
    const of = monthOf(date);
    return of.year === year && of.month === month;
  });

export const onDay = (items: readonly CalendarItem[], day: string) =>
  items.filter(({ date }) => date === day);

export const groupByDay = (items: readonly CalendarItem[]) => {
  const days = new Map<string, CalendarItem[]>();
  for (const item of items) days.set(item.date, [...(days.get(item.date) ?? []), item]);
  return [...days].map(([date, entries]) => ({
    date,
    entries: [
      ...entries.filter(({ isOwn }) => isOwn).reverse(),
      ...entries.filter(({ isOwn }) => !isOwn),
    ],
  }));
};

export const dayColors = (items: readonly CalendarItem[], day: string) => [
  ...new Set(onDay(items, day).map(({ color }) => color)),
];
