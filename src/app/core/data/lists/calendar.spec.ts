import {
  addEntry,
  catalogKey,
  dayColors,
  groupByDay,
  hiddenCount,
  hideEntry,
  inMonth,
  onDay,
  removeEntry,
  restoreAll,
  safeColor,
  visibleEntries,
} from './calendar';

const CATALOG = [
  { date: '2026-11-06', title: 'Release', color: '#ff0000' },
  { date: '2026-10-01', title: 'Preorder', color: 'red;background:url(x)' },
];
const SAVED = {
  mine: [
    { id: 'm1', date: '2026-11-06', title: 'Mine', color: '#00ff00' },
    { id: 'm2', date: '2025-11-02', title: 'Old', color: '#00FF00' },
  ],
  hidden: ['s|2026-12-01|Gone'],
};
const EMPTY = { mine: [], hidden: [] };
const FIELDS = { date: '2026-11-06', title: '  New  ', color: '#123456' };
const titles = (items: readonly { title: string }[]) => items.map(({ title }) => title);

describe('calendar', () => {
  it('AC4 merges catalog and own entries by date, catalog first', () => {
    const items = visibleEntries(CATALOG, SAVED);
    expect(titles(items)).toEqual(['Old', 'Preorder', 'Release', 'Mine']);
    expect(items[2]).toEqual({
      key: 's|2026-11-06|Release',
      date: '2026-11-06',
      title: 'Release',
      color: '#ff0000',
      isOwn: false,
    });
    expect(items[3]).toMatchObject({ key: 'm1', isOwn: true });
    expect(items[1].color).toBe('#2563eb');
  });

  it('AC16 keeps hidden what the old app hid', () => {
    const saved = { mine: [], hidden: ['s|2026-11-06|Release'] };
    expect(titles(visibleEntries(CATALOG, saved))).toEqual(['Preorder']);
    expect(catalogKey(CATALOG[0])).toBe('s|2026-11-06|Release');
  });

  it('AC10 counts only the hidden entries that are still in the catalog', () => {
    expect(hiddenCount(CATALOG, SAVED)).toBe(0);
    expect(hiddenCount(CATALOG, hideEntry(SAVED, catalogKey(CATALOG[0])))).toBe(1);
  });

  it('AC10 hides once and restores everything', () => {
    const hidden = hideEntry(EMPTY, 's|a|b');
    expect(hidden.hidden).toEqual(['s|a|b']);
    expect(hideEntry(hidden, 's|a|b')).toBe(hidden);
    expect(restoreAll(hidden)).toEqual(EMPTY);
  });

  it('AC7 adds an own entry with a trimmed title', () => {
    expect(addEntry(EMPTY, FIELDS, 7).mine).toEqual([
      { id: 'm7', date: '2026-11-06', title: 'New', color: '#123456' },
    ]);
  });

  it('AC7 never repeats an id', () => {
    const twice = addEntry(addEntry(EMPTY, FIELDS, 7), FIELDS, 7);
    const ids = addEntry(twice, FIELDS, 7).mine.map(({ id }) => id);
    expect(new Set(ids).size).toBe(3);
  });

  it.each([
    { date: '', title: 'A' },
    { date: '2026-02-30', title: 'A' },
    { date: '2026-11-06', title: '   ' },
    { date: '2026-11-06', title: 'a'.repeat(121) },
  ])('AC8 does not add %j', (wrong) => {
    expect(addEntry(EMPTY, { ...FIELDS, ...wrong }, 7)).toBe(EMPTY);
  });

  it('AC8 accepts a title of 120 characters', () => {
    expect(addEntry(EMPTY, { ...FIELDS, title: 'a'.repeat(120) }, 7).mine).toHaveLength(1);
  });

  it('AC9 removes only that own entry', () => {
    expect(removeEntry(SAVED, 'm1').mine.map(({ id }) => id)).toEqual(['m2']);
    expect(removeEntry(SAVED, 'x')).toBe(SAVED);
  });

  it('AC5 gives the entries of a month and of a day', () => {
    const items = visibleEntries(CATALOG, SAVED);
    expect(titles(inMonth(items, { year: 2026, month: 11 }))).toEqual(['Release', 'Mine']);
    expect(titles(onDay(items, '2026-10-01'))).toEqual(['Preorder']);
    expect(onDay(items, '2026-10-02')).toEqual([]);
  });

  it('AC4 gives each color of a day once', () => {
    const more = [...CATALOG, { date: '2026-11-06', title: 'Same', color: '#ff0000' }];
    expect(dayColors(visibleEntries(more, SAVED), '2026-11-06')).toEqual(['#ff0000', '#00ff00']);
  });

  it.each(['', 'red', '#fff', '#12345g', '#123456;color:red', 'url(javascript:x)'])(
    'replaces the unsafe color %j',
    (color) => expect(safeColor(color)).toBe('#2563eb'),
  );

  it('keeps a hexadecimal color', () => {
    expect(safeColor('#AbCdEf')).toBe('#AbCdEf');
  });

  it('AC11 groups by day in the order received, own entries first and the last added on top', () => {
    const catalog = [
      { date: '2026-11-06', title: 'First', color: '#ff0000' },
      { date: '2026-11-06', title: 'Second', color: '#ff0000' },
      { date: '2026-11-07', title: 'Alone', color: '#ff0000' },
    ];
    const saved = {
      mine: [
        { id: 'm1', date: '2026-11-06', title: 'Early', color: '#00ff00' },
        { id: 'm2', date: '2026-11-06', title: 'Late', color: '#00ff00' },
      ],
      hidden: [],
    };
    const items = visibleEntries(catalog, saved);
    const groups = groupByDay(items);
    expect(groups.map(({ date }) => date)).toEqual(['2026-11-06', '2026-11-07']);
    expect(titles(groups[0].entries)).toEqual(['Late', 'Early', 'First', 'Second']);
    expect(titles(groups[1].entries)).toEqual(['Alone']);
    expect(groups.flatMap(({ entries }) => entries)).toHaveLength(items.length);
    expect(groupByDay([])).toEqual([]);
  });
});
