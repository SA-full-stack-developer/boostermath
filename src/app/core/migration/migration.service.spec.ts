import { TestBed } from '@angular/core/testing';
import { readExpansion } from '@core/data/catalog/catalog';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { UserDataRepository } from '@core/data/user/user-data.repository';
import { Subject, of } from 'rxjs';
import { MigrationService } from './migration.service';

const EXPANSION = readExpansion(
  { id: 'a', name: 'A', rev: 1, csv: 'Box;9;50;;;ES;;;box', finds: [] },
  'g',
);
const CATALOG = {
  games: [{ id: 'g', name: 'G', icon: '', image: '' }],
  expansions: EXPANSION ? [EXPANSION] : [],
  calendar: [],
  news: [],
  missing: [] as string[],
};
const V1 = {
  'boostermath.v1.s.a': JSON.stringify({
    csv: 'Box;9;50;;;ES;;',
    finds: [{ n: 'Box', s: 'Shop', p: 5, u: 'https://s.test' }],
    fav: { Box: true },
  }),
  'boostermath.v1.cal': JSON.stringify({ mine: [{ id: 'm', d: '2026-01-01', t: 'Mine' }] }),
};
const DONE = 'boostermath.v2.migration';
const A = 'boostermath.v2.expansion.a';

describe('MigrationService', () => {
  const load = vi.fn(() => of(CATALOG));
  const run = () => TestBed.inject(MigrationService).run();
  const restart = () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: CatalogRepository, useValue: { load } }],
    });
  };
  const put = (data: Record<string, string>) => {
    for (const [key, text] of Object.entries(data)) localStorage.setItem(key, text);
  };
  const entries = (prefix: string) =>
    Object.fromEntries(
      Object.entries({ ...localStorage }).filter(([key]) => key.startsWith(prefix)),
    );
  const userData = () => TestBed.inject(UserDataRepository);

  beforeEach(() => {
    localStorage.clear();
    load.mockReset().mockImplementation(() => of(CATALOG));
    restart();
  });
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('AC12 does nothing without old data', async () => {
    expect(await run()).toBe('none');
    expect(localStorage.length).toBe(0);
    expect(load).not.toHaveBeenCalled();
  });

  it('AC7 migrates once and keeps the old data', async () => {
    put(V1);
    const open = userData().expansion('a');
    expect(await run()).toBe('done');
    expect(entries('boostermath.v1.')).toEqual(V1);
    expect(open.value().findings).toHaveLength(1);
    expect(open.value().products).toEqual({ 'a/box': { isFavorite: true } });
    const saved = entries('boostermath.v2.');
    restart();
    expect(await run()).toBe('none');
    expect(load).toHaveBeenCalledTimes(1);
    expect(entries('boostermath.v2.')).toEqual(saved);
  });

  it('AC7 does not bring back what the user deletes later', async () => {
    put(V1);
    await run();
    const open = userData().expansion('a');
    open.save({ ...open.value(), findings: [] });
    restart();
    await run();
    expect(userData().expansion('a').value().findings).toEqual([]);
  });

  it('AC7 does not repeat anything when another tab finishes first', async () => {
    put(V1);
    const slow = new Subject<typeof CATALOG>();
    load.mockImplementationOnce(() => slow.asObservable() as ReturnType<typeof load>);
    const first = run();
    expect(await run()).toBe('done');
    const saved = entries('boostermath.v2.');
    slow.next(CATALOG);
    slow.complete();
    expect(await first).toBe('none');
    expect(entries('boostermath.v2.')).toEqual(saved);
  });

  it('AC11 waits for the whole catalog', async () => {
    put(V1);
    load.mockImplementationOnce(() => of({ ...CATALOG, missing: ['b.json'] }));
    expect(await run()).toBe('postponed');
    expect({ ...localStorage }).toEqual(V1);
    expect(await run()).toBe('done');
  });

  it('AC11 waits while old data is damaged', async () => {
    put({ ...V1, 'boostermath.v1.meta': '{' });
    expect(await run()).toBe('postponed');
    expect(entries('boostermath.v2.')).toEqual({});
    localStorage.removeItem('boostermath.v1.meta');
    expect(await run()).toBe('done');
  });

  it.each([A, 'boostermath.v2.calendar', DONE])(
    'AC11 leaves nothing when there is no space for %s',
    async (full) => {
      put(V1);
      const write = Storage.prototype.setItem;
      const failure = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
        this: Storage,
        key,
        text,
      ) {
        if (key === full) throw new DOMException('full', 'QuotaExceededError');
        write.call(this, key, text);
      });
      expect(await run()).toBe('postponed');
      expect({ ...localStorage }).toEqual(V1);
      failure.mockRestore();
      expect(await run()).toBe('done');
    },
  );

  it('AC11 survives a blocked storage', async () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    expect(await run()).toBe('postponed');
  });

  it('AC11 does not write over new data it cannot read', async () => {
    put({ ...V1, [A]: 'damaged' });
    expect(await run()).toBe('postponed');
    expect({ ...localStorage }).toEqual({ ...V1, [A]: 'damaged' });
  });

  it('AC11 completes what a closed browser left halfway', async () => {
    put(V1);
    await run();
    const saved = entries('boostermath.v2.');
    localStorage.removeItem(DONE);
    localStorage.removeItem('boostermath.v2.calendar');
    restart();
    expect(await run()).toBe('done');
    expect(entries('boostermath.v2.')).toEqual(saved);
  });

  it('keeps what the user saved before a late migration', async () => {
    put(V1);
    const { calendar, preferences } = userData();
    preferences.save({ isHelpOpen: false, hasSeenNotice: true });
    const open = userData().expansion('a');
    const mine = { id: 'new', date: '2026-03-03', title: 'New', color: '#000' };
    calendar.save({ mine: [mine], hidden: ['x'] });
    open.save({
      ...open.value(),
      ideal: 3,
      products: { 'a/box': { isFavorite: false, notes: 'new' } },
      findings: [
        {
          productId: 'a/box',
          shop: 'New',
          price: 1,
          url: '',
          isAvailable: true,
          language: 'ES',
          notes: '',
          history: [],
        },
      ],
    });
    expect(await run()).toBe('done');
    expect(open.value()).toMatchObject({
      ideal: 3,
      products: { 'a/box': { isFavorite: false, notes: 'new' } },
    });
    expect(open.value().findings.map(({ shop }) => shop)).toEqual(['New', 'Shop']);
    expect(calendar.value().mine.map(({ id }) => id)).toEqual(['new', 'm']);
    expect(calendar.value().hidden).toEqual(['x']);
    expect(preferences.value()).toEqual({ isHelpOpen: false, hasSeenNotice: true });
  });
});
