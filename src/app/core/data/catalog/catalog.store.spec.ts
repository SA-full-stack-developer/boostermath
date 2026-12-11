import { computed } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Subject, of } from 'rxjs';
import { readCalendar, readExpansion, readNews } from './catalog';
import { CatalogRepository } from './catalog.repository';
import { CatalogStore } from './catalog.store';
import { UserDataRepository } from '@core/data/user/user-data.repository';

const EXPANSION = readExpansion(
  { id: 'a', name: 'A', rev: 1, csv: 'Box;9;50;;;ES;;;box', finds: [] },
  'g',
);
const CATALOG = {
  games: [{ id: 'g', name: 'G', icon: '', image: '' }],
  expansions: EXPANSION ? [EXPANSION] : [],
  calendar: readCalendar([{ d: '2026-11-06', t: 'Release' }]) ?? [],
  news: readNews([{ n: 'Official', u: 'https://official.test' }]) ?? [],
  missing: [] as string[],
  hasCalendarFailed: false,
  hasNewsFailed: false,
  hasGames: true,
  hasAllExpansions: true,
};

describe('CatalogStore', () => {
  const load = vi.fn(() => of(CATALOG));
  const start = async () => {
    TestBed.configureTestingModule({
      providers: [{ provide: CatalogRepository, useValue: { load } }],
    });
    const store = TestBed.inject(CatalogStore);
    await store.whenLoaded();
    return store;
  };
  const state = ({ games, hasFailed, isPartial, isLoading }: CatalogStore) => ({
    games: games().map(({ id }) => id),
    hasFailed: hasFailed(),
    isPartial: isPartial(),
    isLoading: isLoading(),
  });
  const GOOD = { games: ['g'], hasFailed: false, isPartial: false, isLoading: false };

  afterEach(() => localStorage.clear());
  beforeEach(() => {
    localStorage.clear();
    load.mockReset().mockImplementation(() => of(CATALOG));
  });

  it('loads the catalog once', async () => {
    const store = await start();
    await store.whenLoaded();
    expect(state(store)).toEqual(GOOD);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('AC10 tells a failed catalog and recovers when reloading', async () => {
    load.mockImplementationOnce(() =>
      of({ ...CATALOG, games: [], expansions: [], hasGames: false }),
    );
    const store = await start();
    expect(state(store)).toEqual({ ...GOOD, games: [], hasFailed: true });
    const slow = new Subject<typeof CATALOG>();
    load.mockImplementationOnce(() => slow.asObservable() as ReturnType<typeof load>);
    const loaded = store.reload();
    expect(store.isLoading()).toBe(true);
    TestBed.tick();
    slow.next(CATALOG);
    slow.complete();
    await loaded;
    expect(state(store)).toEqual(GOOD);
  });

  it('AC10 tells a partial catalog', async () => {
    load.mockImplementationOnce(() => of({ ...CATALOG, hasAllExpansions: false }));
    expect(state(await start())).toEqual({ ...GOOD, isPartial: true });
  });

  it('AC18 gives the dates and the sites of the catalog', async () => {
    const store = await start();
    expect(store.calendar()).toEqual(CATALOG.calendar);
    expect(store.news()).toEqual(CATALOG.news);
    expect([store.hasCalendarFailed(), store.hasNewsFailed()]).toEqual([false, false]);
  });

  it.each([
    ['the calendar', { hasCalendarFailed: true }, [true, false]],
    ['the news', { hasNewsFailed: true }, [false, true]],
  ])('AC18 tells that %s did not load', async (_, flags, failed) => {
    load.mockImplementation(() => of({ ...CATALOG, ...flags }));
    const store = await start();
    expect([store.hasCalendarFailed(), store.hasNewsFailed()]).toEqual(failed);
  });

  it('AC18 does not tell a failure while loading', () => {
    load.mockImplementation(() => new Subject<typeof CATALOG>());
    TestBed.configureTestingModule({
      providers: [{ provide: CatalogRepository, useValue: { load } }],
    });
    const store = TestBed.inject(CatalogStore);
    expect([store.calendar(), store.news()]).toEqual([[], []]);
    expect([store.hasCalendarFailed(), store.hasNewsFailed()]).toEqual([false, false]);
  });

  it('finds a game', async () => {
    const store = await start();
    expect(store.findGame('g')?.name).toBe('G');
    expect(store.findGame('x')).toBeUndefined();
    expect(store.findExpansion('g', 'a')?.name).toBe('A');
    expect(store.findExpansion('g', 'x')).toBeUndefined();
    expect(store.findExpansion('x', 'a')).toBeUndefined();
  });

  it('AC9 follows the data of the user', async () => {
    const store = await start();
    const userData = TestBed.inject(UserDataRepository);
    const [{ expansions }] = store.games();
    const ideal = computed(() => store.view(expansions[0]).ideal);
    expect(ideal()).toBe(6);
    const data = userData.expansion('a');
    data.save({ ...data.value(), ideal: 3 });
    expect(ideal()).toBe(3);
    userData.library.save({ ...userData.library.value(), hiddenGames: ['g'] });
    expect(store.games()).toEqual([]);
  });
});
